# Release SBOMs

Release SBOMs contain CycloneDX VEX statements in `vulnerabilities[].analysis`. The assessment configuration in `vex-assessments.json` is the source-controlled record of each package/advisory decision and its rationale.

Release-specific assessments and evidence are retained under `releases/<version>/` so a new release does not overwrite historical decisions. The [2.3.2 assessment](releases/2.3.2/README.md) includes the complete download, scan coverage, artifact hashes, and findings awaiting investigation. Its decisions are drafts pending release-owner approval.

When applying a release-specific assessment, pass `--assessments releases/<version>/vex-assessments.json` (with the appropriate path from the working directory) and `--sbom-root <release-staging-directory>`. The scan must cover that same staging directory; do not mix historical SBOMs with a release-specific decision file. OSV-Scanner 2.7 uses qualified Maven `group:artifact` names, which the application script matches to CycloneDX component groups and package URLs.

For a release:

1. Generate the package SBOMs from the released artifacts with the Publish SBOM Catalog workflow or `generate.mjs` (see [Generating SBOMs](#generating-sboms)). The generated `site/files` directory holds only this release's SBOMs and is the release staging directory for the next steps.
2. Scan all SBOMs with OSV-Scanner using current complete offline databases and dependency resolution disabled. This avoids sending private package coordinates to an external service.
3. Review every scanner match and add or update the corresponding decision in `vex-assessments.json`.
4. Apply the decisions:

   ```powershell
   node scripts/sbom/apply-vex.mjs --scan <osv-results.json>
   ```

   The command fails when a finding has no decision or a configured decision does not appear in the scan.

5. Rebuild the customer download bundles and catalog hashes:

   ```powershell
   ./scripts/sbom/rebuild-bundles.ps1
   ```

   Only bundles whose SBOM content changed are rebuilt; unchanged bundles keep their bytes and catalog hash.

6. Validate every JSON file against the official CycloneDX schema, validate the catalog and bundle manifests, and verify the hashes stored in each manifest and the catalog.
7. Check that no published file or archive links to a non-public repository. Package metadata, such as a NuGet repository URL, can carry such links into generated SBOMs. CI runs the same check:

   ```powershell
   node scripts/sbom/check-public-links.mjs
   ```

The release owner must approve the assessment decisions before publication. A scanner match alone is not sufficient for a `not_affected` decision; the rationale must be supported by the released runtime, source, configuration, or another reproducible form of evidence.

## Generating SBOMs

`generate.mjs` builds every SBOM from the exact packages already published to NuGet, Maven (`maven.revealbi.io`), npm, and, for the Node engine binaries, `dl.infragistics.com`. No local build output is involved, so an SBOM describes what customers install. The generated SBOMs carry no VEX statements.

### Publish SBOM Catalog workflow

[Publish SBOM Catalog](../../.github/workflows/publish-sbom-catalog.yml) runs manually or from a release pipeline. It:

1. validates the inputs (a preview or CI version is rejected before anything runs);
2. generates the SBOMs for each platform in parallel;
3. bundles them into ZIPs with a `manifest.json` where the platform uses bundles, and keeps each document as a file under `files/` as well;
4. merges the new entries into `static/sbom/catalog.json`;
5. validates everything except the VEX assessment (`validate.mjs --allow-pending-vex`);
6. for `docs-pr`, waits for approval on the `sbom-production` environment and opens a draft pull request.

Targets:

- `dry-run`: generate and validate only. The run's `sbom-release` artifact, kept for 30 days, contains `site/` (the files for `static/sbom`), `base-catalog.json`, and `changed-ids.txt`.
- `docs-pr`: as `dry-run`, then a draft pull request on the `sbom/<product>-<version>` branch that adds the files to `static/sbom`. Its body lists the VEX steps below, and its Validate SBOM Catalog check fails until they are done. The workflow stops if that branch already exists, because regenerating would reset it and discard the assessment commits.
- `storage`: placeholder for the public SBOM storage, rejected by the workflow until that storage exists. It also needs the VEX steps before it can be enabled. [Restore SBOM Catalog](../../.github/workflows/restore-sbom-catalog.yml) is skipped while the `SBOM_STORAGE_BUCKET` variable is unset.

### From generation to VEX

`validate.mjs` fails on an SBOM without the assessment that `apply-vex.mjs` records (`reveal:vex:result` and `reveal:vex:statement-count` in `metadata.properties`). Only the publish workflow passes `--allow-pending-vex`, before the assessment exists. After a `docs-pr` run:

1. Download the staging directory: `gh run download <run-id> --repo RevealBi/Documentation --name sbom-release --dir sbom-release`.
2. Scan `sbom-release/site/files` with OSV-Scanner (step 2 above).
3. Record every decision in `releases/<release>/vex-assessments.json` (step 3). `<release>` is the version for Reveal Server, `client-<version>` for Reveal Client, and `ai-<version>` for Reveal AI. Each product has its own folder because each has its own pull request, and `apply-vex.mjs` rejects a decision that its scan does not use. The 2.3.2 folder was assessed by hand and covers both the server and the client.
4. Apply the decisions to the staging directory, not to `static/sbom/files`, which also holds earlier releases:

   ```powershell
   node scripts/sbom/apply-vex.mjs --scan <osv-results.json> --assessments scripts/sbom/releases/<release>/vex-assessments.json --sbom-root sbom-release/site/files
   ```

5. On the pull request branch, copy `sbom-release/site/files` over `static/sbom/files` and run `./scripts/sbom/rebuild-bundles.ps1`. It rebuilds the bundles whose files changed and refreshes the catalog hashes. The bundles of earlier releases are not rebuilt, so their SHA-256 stays the same.
6. Run `npm run validate:docs` in `scripts/sbom` without `--allow-pending-vex`, push, and mark the pull request ready for review.

Do not regenerate a published release to update its VEX statements. Regenerating replaces the SBOMs and resolves version ranges again; update the release's assessment and apply it instead.

### Triggering from a release pipeline

```bash
gh api repos/RevealBi/Documentation/dispatches \
  -f event_type=rtm-packages-published \
  -F 'client_payload[product]=reveal-server' \
  -F 'client_payload[version]=2.2.2' \
  -F 'client_payload[platform]=all' \
  -F 'client_payload[target]=docs-pr'
```

The token needs `contents: write` on this repository. `platform` defaults to `all` and `target` to `docs-pr`. The approval gate still applies.

A release sends one event per product, for example `reveal-server` and `reveal-client`. The runs wait for each other and start one at a time, in the order they began waiting.

### One-time repository setup

| Setting | Kind | Purpose |
| --- | --- | --- |
| `sbom-production` | Environment | Add required reviewers. Every publication waits for approval. |
| `SBOM_PR_TOKEN` | Secret (optional) | Token for `docs-pr`. Pull requests opened with `GITHUB_TOKEN` do not trigger other workflows, including their own validation. |
| Validate SBOM Catalog | Required status check on `master` | Blocks merging an SBOM pull request whose VEX assessment is missing. The check reports on every pull request, and skips the validation when the pull request changes no SBOM files. |

The `storage` target and the restore workflow also read `SBOM_CATALOG_URL`, `SBOM_STORAGE_BUCKET`, `SBOM_STORAGE_PREFIX`, `SBOM_STORAGE_REGION`, `SBOM_CLOUDFRONT_DISTRIBUTION_ID`, and the `SBOM_AWS_ACCESS_KEY_ID` and `SBOM_AWS_SECRET_ACCESS_KEY` secrets. Leave them unset until the storage exists. Download URLs in the catalog are relative (see `artifactPath` in [lib/catalog.mjs](lib/catalog.mjs)), so the catalog and its files move together.

### How SBOMs are generated

| Platform | Dependency graph | Embedded .NET payload |
| --- | --- | --- |
| .NET (NuGet) | A wrapper `.csproj` references the packages, restored only from nuget.org; `CycloneDX` for .NET. | none |
| Java (Maven) | A wrapper `pom.xml` references the artifacts; `cyclonedx-maven-plugin`. The OS-activated engine profiles are excluded and the target OS engine is added explicitly, so one Linux runner produces both Windows and Linux SBOMs. | syft scans the engine JAR's `RevealEnginePrg` |
| Node (npm) | A wrapper `package.json` installed with `--os`/`--cpu` for the target and `--ignore-scripts`; `cyclonedx-npm`. | syft scans the engine that the package's install script would download from `dl.infragistics.com` |
| JavaScript (npm) | The CycloneDX SBOM that the package's build ships in it at `packageSbom.path`, published unchanged. For a release without one, as for Node. | none |

The generator then:

- replaces the wrapper project with the real root: the published package itself, or a synthetic aggregate or runtime root with `arch`/`os` purl qualifiers;
- records supplier, website, documentation, and distribution URL, adds `io.revealbi.sbom.*` properties, and hashes the published archive when the tool did not;
- removes external references that match `nonPublicLinkPattern`, and fails if such a link remains anywhere in the document;
- has syft list every package in the engine's embedded `deps.json`, including the packages that put no assembly in the binary, and fails if the scan lacks one of them;
- for additive packages (Reveal AI Java/Node), stops at the Reveal Server SDK dependency (`boundaries`), because customers pair it with the matching server SBOM;
- drops components that are not reachable from the root, then orders the output so reruns produce reviewable diffs;
- writes nothing until every requested platform has been generated and checked.

Regenerating 2.3.2 reproduces the published component sets and dependency graphs of all 37 .NET documents. The only graph difference is that the all-connectors aggregate reaches `Reveal.Sdk.Data` through `Reveal.Sdk.AspNetCore` instead of directly. For Java and Node, see [Known limitations](#known-limitations).

### The client package SBOM

The `reveal-sdk` build writes `dist/reveal-sdk.cdx.json` into the npm package: a CycloneDX SBOM of the third-party code inside its two bundles. The generator publishes that file byte for byte, so the catalog copy and the copy customers install are the same document. The steps listed above do not apply to it. Instead, generation fails when:

- the file is not valid CycloneDX 1.7, or its root is not `pkg:npm/reveal-sdk@<version>`;
- a SHA-256 it lists for a file differs from that file in the package, or it lists none for a file in `packageSbom.files`;
- its root has no supplier or lacks one of the platform's `io.revealbi.sbom.*` properties, because nothing adds them afterwards;
- it links to a non-public repository, or lists a component that its dependency graph does not reach from the root.

A release that does not ship the file keeps the cyclonedx-npm result.

### Configuration

[`sbom.config.json`](sbom.config.json) describes every product platform: the packages, how documents are grouped into a bundle, labels, and the embedded payloads. Common changes:

- **New connector or AI provider package:** add its package id to the `forEach` list. Aggregates that reference `@connector` or `@package` pick it up automatically. The list is not discovered from NuGet, so check it against the packages published for the release.
- **New platform or runtime:** add a document with its `root`, `npmTarget` or `mavenExclusions`, and `embedded` source.
- **SBOM shipped in an npm package:** `packageSbom.path` is its path inside the package, and `packageSbom.files` lists the bundles it must give a SHA-256 for. See [The client package SBOM](#the-client-package-sbom).
- **First release that ships the client SBOM:** set `packageSbom.requiredFrom` to its version. From that version on, a package without the SBOM fails instead of falling back to cyclonedx-npm.
- **Tool versions:** `tools` pins CycloneDX for .NET and the Maven plugin. `package.json` pins `cyclonedx-npm`, and the workflow pins syft.

### Validation

`validate.mjs` blocks publication when:

- `catalog.json` fails `static/sbom/catalog.schema.json`, or has duplicate ids or download URLs;
- a catalog entry, or the root component of any SBOM, has a non-numeric (preview or CI) version;
- a download is unreachable, or its SHA-256 does not match the catalog;
- a bundle's `manifest.json` fails `static/sbom/bundle-manifest.schema.json`, disagrees with its catalog entry, lists a missing file or a file with a different SHA-256, or the ZIP contains a file other than `manifest.json`, `README.txt`, and the files that `manifest.json` lists;
- an SBOM is not valid CycloneDX (strict JSON schema validation), is a different spec version from the catalog, reuses a `bom-ref`, or has a dependency on a missing component;
- an SBOM has no VEX assessment from `apply-vex.mjs`, its statement count does not match its managed VEX statements, or a statement lacks the state, detail, justification, or response that `apply-vex.mjs` requires, unless `--allow-pending-vex` is passed.

It warns, without failing unless `--strict` is passed, when a Reveal-owned component has a prerelease version or looks like a debug build.

[Validate SBOM Catalog](../../.github/workflows/validate-sbom-catalog.yml) runs it on pull requests against the checked-in catalog. Its weekly run downloads and checks the public catalog instead: `SBOM_CATALOG_URL`, or `https://help.revealbi.io/sbom/catalog.json` while that variable is unset.

`merge-catalog.mjs` rejects an existing id with a different artifact unless `--allow-replace` / `allow_replace` is set. Applying VEX changes published files through `apply-vex.mjs` and `rebuild-bundles.ps1`, not through `merge-catalog.mjs`.

### Running locally

Requirements: Node 20+, and for the platforms you generate: .NET SDK 8+ with `dotnet tool install -g CycloneDX --version 6.2.0`, JDK 17 with Maven, and syft. Set `CYCLONEDX_DOTNET`, `MVN`, or `SYFT` if the tools are not on `PATH`.

```bash
cd scripts/sbom
npm ci
npm run validate:docs                                   # validate static/sbom
node --test package-sbom.test.mjs apply-vex.test.mjs cyclonedx.test.mjs checks.test.mjs dotnet-bundle.test.mjs generate.test.mjs
node generate.mjs --product reveal-server --platform node --version 2.2.1 --out out
node merge-catalog.mjs --catalog ../../static/sbom/catalog.json --entries out/entries \
  --output out/site/catalog.json --changed-ids-file out/changed-ids.txt
node validate.mjs --catalog out/site/catalog.json --ids "$(cat out/changed-ids.txt)" --allow-pending-vex
```

Use `--keep-work` to keep the wrapper projects and downloads under `out/.work`.

### Known limitations

- **Engine inventory (Java and Node).** The 2.3.2 documents were built from the engine's embedded `deps.json`. A generated document takes the packages from the syft scan instead. The scan is checked against that `deps.json`, but it prefixes the runtime pack names with `runtimepack.` and adds no package hashes.
- **Reveal AI Java and Node** include .NET assemblies without a `*.deps.json`, so syft identifies them from assembly metadata (for example `Microsoft.Extensions.AI.Abstractions@10.800.326.37702` instead of `10.8.3`), and the generator prints a warning. Review these two SBOMs by hand.
- **JavaScript client.** The published `reveal-sdk` package inlines its dependencies, so cyclonedx-npm reports 0 components for a release that does not ship its own SBOM (2.3.2 and earlier).
- **VEX and the client SBOM.** `apply-vex.mjs` writes the assessment into the SBOM file, so after that step the published client SBOM no longer has the SHA-256 of the file in the npm package.
- **Version ranges** are resolved at generation time. For example, the published `reveal-sdk-core` POM declares `jackson-databind [2.13,3.0)`, and `reveal-sdk-node-ai` declares `reveal-sdk-node >=2.2.0`. The SBOM records the version resolved on the day it was generated.
- `cyclonedx-maven-plugin` 2.9.x writes CycloneDX 1.6. The output is labelled 1.7, which is a strict superset, and validated against the 1.7 schema.
