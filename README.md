# Documentation

### Install the docs

Clone/Fork the repo and run the following command
```bash
npm install
```

> **Note on the AI search plugin**
>
> `@igniteui/reveal-ai-plugin` powers the AI search box. It is installed from git, from
> the internal [IgniteUI/reveal-ai-plugin](https://github.com/IgniteUI/reveal-ai-plugin)
> repository, and built during `npm install`. If you cannot read that repository, `npm install`
> will log a git error for that one package.
>
> **This is expected and safe to ignore.** The plugin is an *optional* dependency, so the
> install still succeeds, and the site builds and runs normally - only the AI search box
> is missing. The build prints a line confirming it was skipped.
>
> If you need the AI search box locally, you only need read access to that repository
> (members of our GitHub enterprise have it, since the repo is internal) and working git
> credentials for github.com, over SSH or HTTPS. No PAT is required.

### Run the docs

English
```bash
npm start
```

Japanese
```bash
npm run start:ja
```

### Generate translation strings

English
```bash
npm run write-translations
```

Japanese
```bash
npm run write-translations:ja
```

### Build the docs

```bash
npm run build
```

### SBOM catalog

The unversioned Trust Center loads its SBOM catalog at runtime. Local builds
use `static/sbom/catalog.json`, which contains the current server and browser
client release entries.

Until public CDN storage is available, the current downloadable documents live
under `static/sbom/files` and the catalog uses relative URLs. Remove those checked-in
documents after copying them to the CDN and setting `SBOM_CATALOG_URL` to the
published catalog location.

Set `SBOM_CATALOG_URL` when building the site to use the production catalog:

```bash
SBOM_CATALOG_URL=https://cdn.example.com/reveal/sbom/catalog.json npm run build
```

The GitHub Actions workflow reads the same value from the
`SBOM_CATALOG_URL` repository variable. An external catalog must allow browser
requests from `https://help.revealbi.io`. Relative SBOM download URLs in the
catalog are resolved against the catalog URL, so the catalog and SBOM files can
move together between staging and production CDN prefixes.

SBOMs are generated from the published RTM packages by the
[Publish SBOM Catalog](.github/workflows/publish-sbom-catalog.yml) workflow, then get their
VEX assessment from `apply-vex.mjs` before they are merged. Change `catalog.json` and the
SBOM files only with the scripts in [scripts/sbom](scripts/sbom/README.md), which documents
the release process, validation rules, and rollback. Only numeric RTM package versions
are accepted; preview releases and CI builds must not be added to the catalog.

To validate the checked-in catalog locally:

```bash
cd scripts/sbom
npm ci
npm run validate:docs
```
