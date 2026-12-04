// node --test scripts/sbom/package-sbom.test.mjs (after npm ci in scripts/sbom)
import assert from 'node:assert/strict';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {readPackageSbom} from './lib/ecosystems.mjs';

const config = {format: {name: 'CycloneDX', version: '1.7'}};
const platform = {ecosystem: 'npm'};

function sbom({specVersion = '1.7', rootPurl = 'pkg:npm/reveal-sdk@9.9.9', componentType = 'library'} = {}) {
  return {
    bomFormat: 'CycloneDX',
    specVersion,
    serialNumber: 'urn:uuid:3e671687-395b-41f5-a30f-a58921a69b79',
    version: 1,
    metadata: {component: {type: 'library', name: 'reveal-sdk', version: '9.9.9', purl: rootPurl, 'bom-ref': rootPurl}},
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

const read = (workDir, sbomPath) =>
  readPackageSbom({
    config,
    platform,
    document: {fileName: 'reveal-sdk-client-9.9.9.cdx.json', packages: ['reveal-sdk'], packageSbom: {path: sbomPath}},
    version: '9.9.9',
    workDir,
  });

test('uses a valid CycloneDX 1.7 SBOM at the configured path', async (t) => {
  const workDir = await packageWith({'dist/sbom.cdx.json': sbom()});
  t.after(() => rm(workDir, {recursive: true, force: true}));
  const bom = await read(workDir, 'dist/sbom.cdx.json');
  assert.equal(bom.metadata.component.purl, 'pkg:npm/reveal-sdk@9.9.9');
  assert.equal(bom.components.length, 1);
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
