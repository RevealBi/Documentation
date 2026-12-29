// node --test scripts/sbom/checks.test.mjs (after npm ci in scripts/sbom)
import assert from 'node:assert/strict';
import test from 'node:test';
import {checkSbom} from './lib/checks.mjs';

const ROOT = 'pkg:npm/reveal-sdk@9.9.9';
const LODASH = 'pkg:npm/lodash@4.17.21';
const FILE = `${ROOT}#dist/reveal-sdk.js`;

function sbom() {
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.7',
    serialNumber: 'urn:uuid:3e671687-395b-41f5-a30f-a58921a69b79',
    version: 1,
    metadata: {
      component: {
        type: 'library',
        name: 'reveal-sdk',
        version: '9.9.9',
        purl: ROOT,
        'bom-ref': ROOT,
        components: [{type: 'file', name: 'dist/reveal-sdk.js', 'bom-ref': FILE}],
      },
    },
    components: [{type: 'library', name: 'lodash', version: '4.17.21', purl: LODASH, 'bom-ref': LODASH}],
    dependencies: [{ref: ROOT, dependsOn: [FILE]}, {ref: FILE, dependsOn: [LODASH]}, {ref: LODASH}],
  };
}

function withVex(statements) {
  const bom = sbom();
  bom.metadata.properties = [
    {name: 'reveal:vex:result', value: statements.length > 0 ? 'vex_statements_included' : 'no_known_vulnerabilities_detected'},
    {name: 'reveal:vex:statement-count', value: String(statements.length)},
  ];
  bom.vulnerabilities = statements.map((analysis, index) => ({
    'bom-ref': `vex:GHSA-test-${index}:${LODASH}`,
    id: `GHSA-test-${index}`,
    ...(analysis ? {analysis} : {}),
    affects: [{ref: LODASH}],
    properties: [{name: 'reveal:vex:managed', value: 'true'}],
  }));
  return bom;
}

const check = (bom, options = {}) =>
  checkSbom(JSON.stringify(bom), {label: 'test', formatVersion: '1.7', expectedVersion: '9.9.9', ...options}).then((result) => result.errors);

test('accepts dependencies on the children of metadata.component', async () => {
  assert.deepEqual(await check(sbom()), []);
});

test('rejects a bom-ref that a child of metadata.component shares with another component', async () => {
  const bom = sbom();
  bom.components[0]['bom-ref'] = FILE;
  bom.dependencies = [{ref: ROOT, dependsOn: [FILE]}, {ref: FILE}];
  assert.deepEqual(await check(bom), [`test: bom-ref '${FILE}' is used by more than one component.`]);
});

test('accepts VEX statements that carry the decision apply-vex.mjs requires', async () => {
  const bom = withVex([
    {state: 'not_affected', justification: 'code_not_reachable', detail: 'The vulnerable function is not called.'},
    {state: 'exploitable', response: ['update'], detail: 'Fixed in the next release.'},
    {state: 'in_triage', detail: 'Under investigation.'},
  ]);
  assert.deepEqual(await check(bom, {requireVex: true}), []);
  assert.deepEqual(await check(withVex([]), {requireVex: true}), []);
});

test('rejects VEX statements without a complete decision', async () => {
  const bom = withVex([
    null,
    {state: 'not_affected', detail: 'The vulnerable function is not called.'},
    {state: 'exploitable', response: [], detail: 'Fixed in the next release.'},
    {state: 'in_triage'},
  ]);
  assert.deepEqual(await check(bom, {requireVex: true}), [
    "test: VEX statement 'GHSA-test-0' has no analysis state.",
    "test: VEX statement 'GHSA-test-0' has no assessment detail.",
    "test: VEX statement 'GHSA-test-1' is not_affected without a justification.",
    "test: VEX statement 'GHSA-test-2' is exploitable without a response.",
    "test: VEX statement 'GHSA-test-3' has no assessment detail.",
  ]);
  assert.deepEqual(await check(bom), []);
});
