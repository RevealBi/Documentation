// node --test scripts/sbom/dotnet-bundle.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import {bundledDepsJson, packagesMissingFromScan} from './lib/dotnet-bundle.mjs';

const SIGNATURE = Buffer.from('8b1202b96a612038727b930214d7a03213f5b9e6efae3318ee3b2dce24b36aae', 'hex');

const DEPS = {
  libraries: {
    'RevealEnginePrg/9.9.9': {type: 'project'},
    'Newtonsoft.Json/13.0.3': {type: 'package'},
    'System.Runtime/4.3.0': {type: 'package'},
    'runtimepack.Microsoft.NETCore.App.Runtime.linux-x64/8.0.19': {type: 'runtimepack'},
  },
};

/** A file laid out as the .NET host expects: marker, bundle header, then deps.json. */
function bundle({major = 6, depsJson = JSON.stringify(DEPS)} = {}) {
  const id = Buffer.from('bundle-id');
  const host = Buffer.alloc(64);
  const headerOffset = host.length + 8 + SIGNATURE.length;
  const header = Buffer.alloc(12 + 1 + id.length + 16);
  header.writeUInt32LE(major, 0);
  header.writeUInt32LE(0, 4);
  header.writeInt32LE(1, 8);
  header.writeUInt8(id.length, 12);
  id.copy(header, 13);
  const deps = Buffer.from(depsJson);
  header.writeBigInt64LE(BigInt(headerOffset + header.length), 13 + id.length);
  header.writeBigInt64LE(BigInt(deps.length), 13 + id.length + 8);
  const marker = Buffer.alloc(8);
  marker.writeBigInt64LE(BigInt(headerOffset));
  return Buffer.concat([host, marker, SIGNATURE, header, deps]);
}

const scanOf = (...keys) => ({
  components: keys.map((key) => {
    const [name, version] = key.split('/');
    return {type: 'library', name, version};
  }),
});

test('reads the deps.json of a single-file bundle', () => {
  assert.deepEqual(bundledDepsJson(bundle()), DEPS);
  assert.deepEqual(bundledDepsJson(bundle({depsJson: `﻿${JSON.stringify(DEPS)}`})), DEPS);
});

test('rejects a file that is not a bundle with a deps.json', () => {
  assert.throws(() => bundledDepsJson(Buffer.alloc(256)), /not a \.NET single-file bundle/);
  assert.throws(() => bundledDepsJson(bundle({major: 1})), /bundle version 1/);
  assert.throws(() => bundledDepsJson(bundle({depsJson: ''})), /carries no deps\.json/);
});

test('reports the packages and runtime packs a scan lacks, but not project references', () => {
  const complete = scanOf('newtonsoft.json/13.0.3', 'System.Runtime/4.3.0', 'runtimepack.Microsoft.NETCore.App.Runtime.linux-x64/8.0.19');
  assert.deepEqual(packagesMissingFromScan(DEPS, complete), []);

  const withoutReferenceOnly = scanOf('Newtonsoft.Json/13.0.3', 'System.Runtime/4.4.0');
  assert.deepEqual(packagesMissingFromScan(DEPS, withoutReferenceOnly), [
    'System.Runtime/4.3.0',
    'runtimepack.Microsoft.NETCore.App.Runtime.linux-x64/8.0.19',
  ]);
});
