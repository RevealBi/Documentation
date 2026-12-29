// Reads the deps.json that a .NET single-file bundle carries, to check a scan of the bundle
// against the inventory the application itself declares.

// The host locates the bundle header through this marker: the header offset as a 64-bit
// integer, followed by these 32 bytes.
const BUNDLE_SIGNATURE = Buffer.from('8b1202b96a612038727b930214d7a03213f5b9e6efae3318ee3b2dce24b36aae', 'hex');

/** Returns the parsed deps.json of a .NET single-file bundle, given the bundle's bytes. */
export function bundledDepsJson(data) {
  const signature = data.indexOf(BUNDLE_SIGNATURE);
  if (signature < 8) throw new Error('The file is not a .NET single-file bundle.');
  let position = Number(data.readBigInt64LE(signature - 8));
  if (position <= 0 || position + 12 > data.length) throw new Error('The .NET bundle header is missing.');

  // Header: major and minor version, file count, bundle id (length-prefixed string), then
  // from version 2 (.NET 5) the offset and size of deps.json.
  const major = data.readUInt32LE(position);
  if (major < 2) throw new Error(`.NET bundle version ${major} does not record where its deps.json is.`);
  position += 12;
  let idLength = 0;
  for (let shift = 0; ; shift += 7) {
    const byte = data[position++];
    idLength |= (byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) break;
  }
  position += idLength;
  const offset = Number(data.readBigInt64LE(position));
  const size = Number(data.readBigInt64LE(position + 8));
  if (size <= 0 || offset + size > data.length) throw new Error('The .NET bundle carries no deps.json.');
  return JSON.parse(data.toString('utf8', offset, offset + size).replace(/^﻿/, ''));
}

/**
 * Returns the 'name/version' of every NuGet package and runtime pack that deps.json lists
 * and a CycloneDX scan has no component for. Project references are not packages.
 */
export function packagesMissingFromScan(depsJson, scan) {
  const scanned = new Set(
    (scan.components ?? []).map((component) => `${component.name}/${component.version}`.toLowerCase()),
  );
  return Object.entries(depsJson.libraries ?? {})
    .filter(([, library]) => library.type === 'package' || library.type === 'runtimepack')
    .map(([key]) => key)
    .filter((key) => !scanned.has(key.toLowerCase()));
}
