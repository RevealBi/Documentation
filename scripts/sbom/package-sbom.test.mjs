// node --test scripts/sbom/package-sbom.test.mjs (after npm ci in scripts/sbom)
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {readPackageSbom} from './lib/ecosystems.mjs';

const config = {format: {name: 'CycloneDX', version: '1.7'}, nonPublicLinkPattern: 'github\\.com/(?!RevealBi/)[A-Za-z0-9-]+/Reveal[\\w.-]*'};
const distribution = {name: 'io.revealbi.sbom.distribution', value: 'javascript'};
const platform = {ecosystem: 'npm', properties: [distribution]};
const BUNDLE = 'dist/reveal-sdk.js';
const BUNDLE_CONTENT = 'var Reveal = {};';
const sha256 = (content) => createHash('sha256').update(content).digest('hex');

function sbom({
  specVersion = '1.7',
  rootPurl = 'pkg:npm/reveal-sdk@9.9.9',
  componentType = 'library',
  supplier = {name: 'Infragistics Inc.'},
  properties = [distribution],
  files = {},
} = {}) {
  const fileComponents = Object.entries(files).map(([name, hash]) => ({
    type: 'file',
    name,
    'bom-ref': `${rootPurl}#${name}`,
    hashes: [{alg: 'SHA-256', content: hash}],
  }));
  return {
    bomFormat: 'CycloneDX',
    specVersion,
    serialNumber: 'urn:uuid:3e671687-395b-41f5-a30f-a58921a69b79',
    version: 1,
    metadata: {
      component: {
        type: 'library',
        name: 'reveal-sdk',
        version: '9.9.9',
        purl: rootPurl,
        'bom-ref': rootPurl,
        ...(supplier && {supplier}),
        properties,
        ...(fileComponents.length > 0 && {components: fileComponents}),
      },
    },
    components: [{type: componentType, name: 'lodash', version: '4.17.21', purl: 'pkg:npm/lodash@4.17.21', 'bom-ref': 'pkg:npm/lodash@4.17.21'}],
    dependencies: [{ref: rootPurl, dependsOn: ['pkg:npm/lodash@4.17.21']}, {ref: 'pkg:npm/lodash@4.17.21'}],
  };
}

async function packageWith(files) {
  const workDir = await mkdtemp(path.join(os.tmpdir(), 'package-sbom-'));
  const installed = path.join(workDir, 'node_modules', 'reveal-sdk');
  await mkdir(path.join(installed, 'dist'), {recursive: true});
  await writeFile(path.join(installed, 'package.json'), '{"name":"reveal-sdk","version":"9.9.9"}');
  for (const [name, content] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(installed, name)), {recursive: true});
    await writeFile(path.join(installed, name), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return workDir;
}

const read = (workDir, sbomPath, options = {}) =>
  readPackageSbom({
    config,
    platform,
    document: {fileName: 'reveal-sdk-client-9.9.9.cdx.json', packages: ['reveal-sdk'], packageSbom: {path: sbomPath, ...options}},
    version: '9.9.9',
    workDir,
  });

test('uses a valid CycloneDX 1.7 SBOM at the configured path', async (t) => {
  const workDir = await packageWith({'dist/sbom.cdx.json': sbom()});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  const {bom} = await read(workDir, 'dist/sbom.cdx.json');
  assert.equal(bom.metadata.component.purl, 'pkg:npm/reveal-sdk@9.9.9');
  assert.equal(bom.components.length, 1);
});

test('returns the file as shipped, so it can be published unchanged', async (t) => {
  // Unusual spacing that re-serializing the parsed document would not reproduce.
  const shipped = `${JSON.stringify(sbom(), null, 3)}\n\n`;
  const workDir = await packageWith({'dist/sbom.cdx.json': shipped});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  const {bytes} = await read(workDir, 'dist/sbom.cdx.json');
  assert.equal(bytes.toString('utf8'), shipped);
});

test('accepts file hashes that match the files in the package', async (t) => {
  const workDir = await packageWith({
    [BUNDLE]: BUNDLE_CONTENT,
    'dist/sbom.cdx.json': sbom({files: {[BUNDLE]: sha256(BUNDLE_CONTENT)}}),
  });
  t.after(() => rm(workDir, {recursive: true, force: true}));
  const {bom} = await read(workDir, 'dist/sbom.cdx.json', {files: [BUNDLE]});
  assert.equal(bom.metadata.component.components.length, 1);
});

test('rejects a file hash that does not match the file in the package', async (t) => {
  const workDir = await packageWith({
    [BUNDLE]: `/* banner */ ${BUNDLE_CONTENT}`,
    'dist/sbom.cdx.json': sbom({files: {[BUNDLE]: sha256(BUNDLE_CONTENT)}}),
  });
  t.after(() => rm(workDir, {recursive: true, force: true}));
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json'), /lists SHA-256 \w+ for dist\/reveal-sdk\.js, but the file in the package has/);
});

test('rejects an SBOM without a hash for a required file', async (t) => {
  const workDir = await packageWith({[BUNDLE]: BUNDLE_CONTENT, 'dist/sbom.cdx.json': sbom()});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json', {files: [BUNDLE]}), /lists no SHA-256 for dist\/reveal-sdk\.js/);
});

test('rejects a listed file that is not in the package', async (t) => {
  const absent = await packageWith({'dist/sbom.cdx.json': sbom({files: {'dist/missing.js': sha256('')}})});
  const outside = await packageWith({'dist/sbom.cdx.json': sbom({files: {'../../package.json': sha256('')}})});
  t.after(() => Promise.all([absent, outside].map((dir) => rm(dir, {recursive: true, force: true}))));
  await assert.rejects(read(absent, 'dist/sbom.cdx.json'), /lists dist\/missing\.js, which is not a file in the package/);
  await assert.rejects(read(outside, 'dist/sbom.cdx.json'), /lists \.\.\/\.\.\/package\.json, which is not a file in the package/);
});

test('rejects a wrong hash on a file component anywhere in the document', async (t) => {
  const wrong = {type: 'file', name: BUNDLE, 'bom-ref': 'wrong', hashes: [{alg: 'SHA-256', content: sha256('other')}]};
  const topLevel = sbom({files: {[BUNDLE]: sha256(BUNDLE_CONTENT)}});
  topLevel.components.push(wrong);
  const nested = sbom({files: {[BUNDLE]: sha256(BUNDLE_CONTENT)}});
  nested.metadata.component.components[0].components = [wrong];
  const directories = await Promise.all(
    [topLevel, nested].map((document) => packageWith({[BUNDLE]: BUNDLE_CONTENT, 'dist/sbom.cdx.json': document})),
  );
  t.after(() => Promise.all(directories.map((dir) => rm(dir, {recursive: true, force: true}))));
  for (const workDir of directories) {
    await assert.rejects(read(workDir, 'dist/sbom.cdx.json', {files: [BUNDLE]}), /lists SHA-256 \w+ for dist\/reveal-sdk\.js, but the file in the package has/);
  }
});

test('rejects a second SHA-256 that does not match the file', async (t) => {
  const document = sbom({files: {[BUNDLE]: sha256(BUNDLE_CONTENT)}});
  document.metadata.component.components[0].hashes.push({alg: 'SHA-256', content: sha256('other')});
  const workDir = await packageWith({[BUNDLE]: BUNDLE_CONTENT, 'dist/sbom.cdx.json': document});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json', {files: [BUNDLE]}), /lists SHA-256 \w+ for dist\/reveal-sdk\.js, but the file in the package has/);
});

test('rejects a link to a non-public repository, also when the JSON escapes it', async (t) => {
  const withLink = (url) => {
    const document = sbom();
    document.metadata.component.externalReferences = [{type: 'vcs', url}];
    return JSON.stringify(document);
  };
  const plain = withLink('https://github.com/ExampleOrg/RevealClient');
  const escaped = plain.replaceAll('/', '\\/');
  assert.notEqual(escaped, plain);
  const [rejectedPlain, rejectedEscaped, accepted] = await Promise.all(
    [plain, escaped, withLink('https://github.com/RevealBi/Reveal.Sdk.Dom')].map((text) => packageWith({'dist/sbom.cdx.json': text})),
  );
  t.after(() => Promise.all([rejectedPlain, rejectedEscaped, accepted].map((dir) => rm(dir, {recursive: true, force: true}))));
  await assert.rejects(read(rejectedPlain, 'dist/sbom.cdx.json'), /links to a non-public repository/);
  await assert.rejects(read(rejectedEscaped, 'dist/sbom.cdx.json'), /links to a non-public repository/);
  assert.ok(await read(accepted, 'dist/sbom.cdx.json'));
});

test('rejects a root without the supplier or a platform property', async (t) => {
  const workDir = await packageWith({'dist/sbom.cdx.json': sbom({supplier: null})});
  const other = await packageWith({'dist/sbom.cdx.json': sbom({properties: []})});
  t.after(() => Promise.all([workDir, other].map((dir) => rm(dir, {recursive: true, force: true}))));
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json'), /has no supplier on metadata\.component/);
  await assert.rejects(read(other, 'dist/sbom.cdx.json'), /has no property io\.revealbi\.sbom\.distribution=javascript/);
});

test('fails without the SBOM from the first release that must ship it', async (t) => {
  const workDir = await packageWith({[BUNDLE]: BUNDLE_CONTENT});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  assert.equal(await read(workDir, 'dist/sbom.cdx.json', {requiredFrom: '9.10.0'}), null);
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json', {requiredFrom: '9.9.9'}), /ships no SBOM at dist\/sbom\.cdx\.json\. Releases from 9\.9\.9 on must include it/);
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json', {requiredFrom: '9.9'}), /Releases from 9\.9 on must include it/);
});

test('falls back to cyclonedx-npm when the package ships no SBOM', async (t) => {
  const workDir = await packageWith({'dist/reveal-sdk.js': ''});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  assert.equal(await read(workDir, null), null);
  assert.equal(await read(workDir, 'dist/sbom.cdx.json'), null);
});

test('fails when the package ships an SBOM the configuration does not name', async (t) => {
  const workDir = await packageWith({'dist/bom.json': sbom()});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  await assert.rejects(read(workDir, null), /contains dist\/bom\.json, which looks like an SBOM/);
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json'), /packageSbom\.path is 'dist\/sbom\.cdx\.json'/);
});

test('rejects a spec version other than 1.7', async (t) => {
  const workDir = await packageWith({'dist/sbom.cdx.json': sbom({specVersion: '1.6'})});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json'), /is CycloneDX 1\.6; expected CycloneDX 1\.7/);
});

test('rejects a document that fails the CycloneDX 1.7 schema', async (t) => {
  const workDir = await packageWith({'dist/sbom.cdx.json': sbom({componentType: 'not-a-type'})});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json'), /is not valid CycloneDX 1\.7/);
});

test('rejects an SBOM that describes another package or version', async (t) => {
  const workDir = await packageWith({'dist/sbom.cdx.json': sbom({rootPurl: 'pkg:npm/reveal-sdk@9.9.8'})});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  await assert.rejects(read(workDir, 'dist/sbom.cdx.json'), /describes 'pkg:npm\/reveal-sdk@9\.9\.8', not pkg:npm\/reveal-sdk@9\.9\.9/);
});
