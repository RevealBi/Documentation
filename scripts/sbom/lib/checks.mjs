import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import {Spec, Validation} from '@cyclonedx/cyclonedx-library';
import {REPO_ROOT, RTM_VERSION_PATTERN, readJson} from './util.mjs';

const SCHEMA_DIR = path.join(REPO_ROOT, 'static', 'sbom');
const validators = new Map();
let schemaValidators;

export async function loadSchemaValidators() {
  if (!schemaValidators) {
    const ajv = new Ajv2020({allErrors: true, strict: false});
    schemaValidators = {
      catalog: ajv.compile(await readJson(path.join(SCHEMA_DIR, 'catalog.schema.json'))),
      manifest: ajv.compile(await readJson(path.join(SCHEMA_DIR, 'bundle-manifest.schema.json'))),
    };
  }
  return schemaValidators;
}

export function formatAjvErrors(errors = []) {
  return errors.map((error) => `${error.instancePath || '/'} ${error.message}`).join('; ');
}

export function cyclonedxValidator(specVersion) {
  if (!Object.values(Spec.Version).includes(specVersion)) {
    throw new Error(`CycloneDX spec version '${specVersion}' is not supported by the validator.`);
  }
  if (!validators.has(specVersion)) validators.set(specVersion, new Validation.JsonStrictValidator(specVersion));
  return validators.get(specVersion);
}

function* walk(components = []) {
  for (const component of components) {
    yield component;
    yield* walk(component.components);
  }
}

// Written to metadata.properties by apply-vex.mjs after the reviewed VEX decisions are applied.
const VEX_MANAGED = 'reveal:vex:managed';
const VEX_RESULT = 'reveal:vex:result';
const VEX_STATEMENT_COUNT = 'reveal:vex:statement-count';

function checkVex(bom, fail) {
  const properties = new Map((bom.metadata?.properties ?? []).map((property) => [property.name, property.value]));
  const statements = (bom.vulnerabilities ?? []).filter((vulnerability) =>
    (vulnerability.properties ?? []).some((property) => property.name === VEX_MANAGED && property.value === 'true'),
  );
  const managed = statements.length;
  const expected = managed > 0 ? 'vex_statements_included' : 'no_known_vulnerabilities_detected';
  if (!properties.has(VEX_RESULT)) {
    fail(`has no VEX assessment (${VEX_RESULT}). Run the OSV scan and apply-vex.mjs before publishing; see scripts/sbom/README.md.`);
  } else if (properties.get(VEX_RESULT) !== expected || properties.get(VEX_STATEMENT_COUNT) !== String(managed)) {
    fail(`declares ${VEX_RESULT}=${properties.get(VEX_RESULT)} and ${properties.get(VEX_STATEMENT_COUNT)} statement(s), but contains ${managed} managed VEX statement(s).`);
  }
  // A statement counts only with the decision apply-vex.mjs requires before it writes one.
  for (const {id, analysis = {}} of statements) {
    if (!analysis.state) fail(`VEX statement '${id}' has no analysis state.`);
    if (!analysis.detail) fail(`VEX statement '${id}' has no assessment detail.`);
    if (analysis.state === 'not_affected' && !analysis.justification) {
      fail(`VEX statement '${id}' is not_affected without a justification.`);
    }
    if (analysis.state === 'exploitable' && !(analysis.response?.length > 0)) {
      fail(`VEX statement '${id}' is exploitable without a response.`);
    }
  }
}

/**
 * Validates one CycloneDX JSON document: schema validity, the declared format version, the
 * root component version, bom-ref uniqueness, and that every dependency edge resolves. With
 * requireVex, the document must also carry the VEX assessment that apply-vex.mjs records.
 */
export async function checkSbom(text, {label, formatVersion, expectedVersion, revealPatterns = [], requireVex = false}) {
  const errors = [];
  const warnings = [];
  const fail = (message) => errors.push(`${label}: ${message}`);
  const warn = (message) => warnings.push(`${label}: ${message}`);

  let bom;
  try {
    bom = JSON.parse(text);
  } catch (error) {
    fail(`is not valid JSON (${error.message}).`);
    return {errors, warnings};
  }
  if (bom.bomFormat !== 'CycloneDX') fail(`bomFormat is '${bom.bomFormat}', expected 'CycloneDX'.`);
  if (formatVersion && bom.specVersion !== formatVersion) {
    fail(`specVersion is '${bom.specVersion}', but the catalog declares CycloneDX ${formatVersion}.`);
  }
  try {
    const schemaErrors = await cyclonedxValidator(bom.specVersion).validate(text);
    if (schemaErrors) fail(`is not valid CycloneDX ${bom.specVersion}: ${formatAjvErrors(schemaErrors).slice(0, 1500)}`);
  } catch (error) {
    fail(error.message);
  }

  const root = bom.metadata?.component;
  if (!root?.['bom-ref']) {
    fail('has no metadata.component with a bom-ref.');
    return {errors, warnings};
  }
  if (!RTM_VERSION_PATTERN.test(root.version ?? '')) {
    fail(`root component version '${root.version}' is not a numeric RTM version.`);
  }
  if (expectedVersion && root.version !== expectedVersion) {
    fail(`root component version '${root.version}' does not match package version '${expectedVersion}'.`);
  }

  // The root may have children of its own, such as the files of a package.
  const components = [...walk(root.components), ...walk(bom.components)];
  const refs = new Set([root['bom-ref']]);
  for (const component of components) {
    const ref = component['bom-ref'];
    if (!ref) continue;
    if (refs.has(ref)) fail(`bom-ref '${ref}' is used by more than one component.`);
    refs.add(ref);
  }

  const seenEntries = new Set();
  for (const entry of bom.dependencies ?? []) {
    if (seenEntries.has(entry.ref)) fail(`dependency entry '${entry.ref}' appears more than once.`);
    seenEntries.add(entry.ref);
    if (!refs.has(entry.ref)) fail(`dependency entry '${entry.ref}' does not reference a component.`);
    for (const target of entry.dependsOn ?? []) {
      if (!refs.has(target)) fail(`'${entry.ref}' depends on missing component '${target}'.`);
    }
  }
  if (!seenEntries.has(root['bom-ref'])) fail('the root component has no dependency entry.');
  if (requireVex) checkVex(bom, fail);

  // Third-party prerelease dependencies are legitimate. A prerelease Reveal-owned component
  // usually means a preview build is part of an RTM package, so it is surfaced for review.
  const expressions = revealPatterns.map((pattern) => new RegExp(pattern));
  for (const component of components) {
    const purl = component.purl ?? '';
    if (!expressions.some((expression) => expression.test(purl))) continue;
    if (/[-+]/.test(component.version ?? '')) {
      warn(`Reveal component '${purl}' has prerelease version '${component.version}'.`);
    }
    if (/\.Debug\b/i.test(component.name ?? '')) {
      warn(`Reveal component '${purl}' looks like a debug build.`);
    }
  }
  return {errors, warnings, bom};
}
