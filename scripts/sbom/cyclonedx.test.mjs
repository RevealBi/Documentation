// node --test scripts/sbom/cyclonedx.test.mjs (after npm ci in scripts/sbom)
import assert from 'node:assert/strict';
import test from 'node:test';
import {checkSbom} from './lib/checks.mjs';
import {mergeEmbedded, prune} from './lib/cyclonedx.mjs';

const ROOT = 'pkg:npm/reveal-sdk@9.9.9';
const component = (name) => ({type: 'library', name, version: '1.0.0', purl: `pkg:npm/${name}@1.0.0`, 'bom-ref': `pkg:npm/${name}@1.0.0`});
const ref = (name) => `pkg:npm/${name}@1.0.0`;

function sbom({components, dependencies}) {
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.7',
    serialNumber: 'urn:uuid:3e671687-395b-41f5-a30f-a58921a69b79',
    version: 1,
    metadata: {component: {type: 'library', name: 'reveal-sdk', version: '9.9.9', purl: ROOT, 'bom-ref': ROOT}},
    components,
    dependencies,
  };
}

const check = (bom) => checkSbom(JSON.stringify(bom), {label: 'test', formatVersion: '1.7', expectedVersion: '9.9.9'});

test('removes the components the root does not reach, and the edges to them', async () => {
  const bom = sbom({
    components: [component('used'), component('unused'), component('only-from-unused')],
    dependencies: [
      {ref: ROOT, dependsOn: [ref('used')]},
      {ref: ref('used'), dependsOn: []},
      {ref: ref('unused'), dependsOn: [ref('only-from-unused'), ref('used')]},
      {ref: ref('only-from-unused'), dependsOn: []},
    ],
  });
  assert.equal(prune(bom), 2);
  assert.deepEqual(bom.components.map((item) => item.name), ['used']);
  assert.deepEqual(bom.dependencies, [
    {ref: ROOT, dependsOn: [ref('used')]},
    {ref: ref('used'), dependsOn: []},
  ]);
  assert.deepEqual((await check(bom)).errors, []);
});

test('keeps an edge to a component the document never had, so the checks reject it', async () => {
  const bom = sbom({
    components: [component('used')],
    dependencies: [
      {ref: ROOT, dependsOn: [ref('used'), ref('absent')]},
      {ref: ref('used'), dependsOn: [ref('absent-too')]},
    ],
  });
  assert.equal(prune(bom), 0);
  assert.deepEqual(bom.dependencies[0].dependsOn, [ref('used'), ref('absent')]);
  assert.deepEqual((await check(bom)).errors, [
    `test: '${ROOT}' depends on missing component '${ref('absent')}'.`,
    `test: '${ref('used')}' depends on missing component '${ref('absent-too')}'.`,
  ]);
});

test('drops an edge to a removed component from a parent that is kept for a nested component', () => {
  const parent = {...component('parent'), components: [component('nested')]};
  const bom = sbom({
    components: [parent, component('unused')],
    dependencies: [
      {ref: ROOT, dependsOn: [ref('nested')]},
      {ref: ref('nested'), dependsOn: []},
      {ref: ref('parent'), dependsOn: [ref('unused')]},
      {ref: ref('unused'), dependsOn: []},
    ],
  });
  assert.equal(prune(bom), 1);
  assert.deepEqual(bom.dependencies.find((entry) => entry.ref === ref('parent')).dependsOn, []);
});

test('keeps the dependency entries of the children of metadata.component', async () => {
  const file = {type: 'file', name: 'dist/reveal-sdk.js', 'bom-ref': `${ROOT}#dist/reveal-sdk.js`};
  const bom = sbom({
    components: [component('used'), component('unused')],
    dependencies: [
      {ref: ROOT, dependsOn: [file['bom-ref']]},
      {ref: file['bom-ref'], dependsOn: [ref('used')]},
      {ref: ref('used'), dependsOn: []},
      {ref: ref('unused'), dependsOn: []},
    ],
  });
  bom.metadata.component.components = [file];
  assert.equal(prune(bom), 1);
  assert.deepEqual(bom.components.map((item) => item.name), ['used']);
  assert.deepEqual(bom.dependencies, [
    {ref: ROOT, dependsOn: [file['bom-ref']]},
    {ref: file['bom-ref'], dependsOn: [ref('used')]},
    {ref: ref('used'), dependsOn: []},
  ]);
  assert.deepEqual((await check(bom)).errors, []);
});

const ENGINE = 'pkg:generic/engine@9.9.9';
const engine = () => ({type: 'application', name: 'engine', version: '9.9.9', purl: ENGINE, 'bom-ref': ENGINE});
const scan = ({components, dependencies}) => ({components, dependencies, metadata: {}});
const dependsOn = (bom, from) => bom.dependencies.find((entry) => entry.ref === from)?.dependsOn;

test('keeps a dependency cycle of the embedded scan that nothing else depends on', async () => {
  const bom = sbom({components: [], dependencies: [{ref: ROOT, dependsOn: []}]});
  mergeEmbedded(bom, scan({
    components: [component('cycle-b'), component('cycle-a'), component('leaf')],
    dependencies: [
      {ref: ref('cycle-a'), dependsOn: [ref('cycle-b')]},
      {ref: ref('cycle-b'), dependsOn: [ref('cycle-a')]},
      {ref: ref('leaf'), dependsOn: []},
    ],
  }), {engineComponent: engine()});
  assert.deepEqual(dependsOn(bom, ENGINE), [ref('leaf'), ref('cycle-a')]);
  assert.equal(prune(bom), 0);
  assert.deepEqual(bom.components.map((item) => item.name).sort(), ['cycle-a', 'cycle-b', 'engine', 'leaf']);
  assert.deepEqual((await check(bom)).errors, []);
});

test('keeps an embedded scan that is one dependency cycle, without an engine component', () => {
  const bom = sbom({components: [], dependencies: [{ref: ROOT, dependsOn: []}]});
  mergeEmbedded(bom, scan({
    components: [component('cycle-a'), component('cycle-b')],
    dependencies: [
      {ref: ref('cycle-a'), dependsOn: [ref('cycle-b')]},
      {ref: ref('cycle-b'), dependsOn: [ref('cycle-a')]},
    ],
  }));
  assert.deepEqual(dependsOn(bom, ROOT), [ref('cycle-a')]);
  assert.equal(prune(bom), 0);
  assert.deepEqual(bom.components.map((item) => item.name).sort(), ['cycle-a', 'cycle-b']);
});

test('does not add a root for a cycle that a root of the embedded scan reaches', () => {
  const bom = sbom({components: [], dependencies: [{ref: ROOT, dependsOn: []}]});
  mergeEmbedded(bom, scan({
    components: [component('top'), component('cycle-a'), component('cycle-b')],
    dependencies: [
      {ref: ref('top'), dependsOn: [ref('cycle-b')]},
      {ref: ref('cycle-a'), dependsOn: [ref('cycle-b')]},
      {ref: ref('cycle-b'), dependsOn: [ref('cycle-a')]},
    ],
  }), {engineComponent: engine()});
  assert.deepEqual(dependsOn(bom, ENGINE), [ref('top')]);
  assert.equal(prune(bom), 0);
});

test('rejects an embedded scan without packages', () => {
  const bom = sbom({components: [], dependencies: [{ref: ROOT, dependsOn: []}]});
  assert.throws(
    () => mergeEmbedded(bom, scan({components: [{type: 'file', name: 'engine', 'bom-ref': 'file-1'}], dependencies: []})),
    /found no packages/,
  );
});
