// node --test scripts/sbom/generate.test.mjs (after npm ci in scripts/sbom)
// Only arguments that generate.mjs must reject before it downloads anything are tested here.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp, readdir, rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';

const script = fileURLToPath(new URL('./generate.mjs', import.meta.url));

async function generate(...args) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'reveal-sbom-generate-'));
  try {
    const result = spawnSync(process.execPath, [script, '--version', '2.3.2', '--out', path.join(directory, 'out'), ...args], {
      cwd: directory,
      encoding: 'utf8',
    });
    return {...result, written: await readdir(directory)};
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
}

for (const platform of [[], ['--platform', 'all']]) {
  test(`An unknown product is rejected${platform.length > 0 ? ' with --platform all' : ' with the default platform'}`, async () => {
    const result = await generate('--product', 'reveal-sever', ...platform);
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stderr, /Unknown product 'reveal-sever'\. Known: .*reveal-server/);
    assert.deepEqual(result.written, []);
  });
}

for (const concurrency of ['0', '-1', '1.5', 'many', '']) {
  test(`--concurrency '${concurrency}' is rejected before anything is generated`, async () => {
    const result = await generate('--product', 'reveal-server', '--platform', 'dotnet', `--concurrency=${concurrency}`);
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stderr, /--concurrency must be a whole number of 1 or more/);
    assert.doesNotMatch(result.stdout, /resolving/);
    assert.deepEqual(result.written, []);
  });
}
