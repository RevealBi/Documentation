import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Release Notes

## Preview

### New Features

- **Data Grid columns can now show their values as images**. On a text field whose values are absolute `http`/`https` URLs or `data:image` URLs, open the **Display** tab of the field settings (called **Link** before this release) and set **Display as** to **Image**. Each column sets its image size (fit to row height, or a custom size from 16 to 400 px), fit, roundness and an alt text that can include field values. Clicking an image opens a larger preview. See [Image Columns](https://help.revealbi.io/user/chart-types/grid-chart/#image-columns).
- **Server-side PDF, PowerPoint and Image exports embed the images of image columns**. The server downloads each image through your data source provider, which receives it as an `RVWebResourceDataSourceItem` whose data source `Id` starts with `__RevealExportImage:`, and can allow, change or reject it. Without a data source provider, the server downloads every image URL in the data, so allow only the image hosts you trust. If your provider throws for items it doesn't recognize, as recommended in [Row-Level Security](https://help.revealbi.io/web/row-level-security/), handle the image items first, or no image is exported. Exports from the dashboard's **Export** menu show remote images as their URL. See [Image Columns in Exports](https://help.revealbi.io/web/server-export/#image-columns-in-exports).
- `MaxConcurrentImageDownloads` in the export configuration limits how many images the server downloads at the same time across all exports (4 by default). The new `RefuseRedirects` property of `RVWebResourceDataSource` makes a Web Resource download fail on a redirect instead of following it; image downloads for exports set it to `true`.
- The Java SDK now reports when the Reveal server stops working, for example when the operating system ends the engine process because memory runs low. `IRevealServer.getStatus()` returns `RUNNING`, `FAILED` or `SHUT_DOWN`, with the reason for a failure, and `IRevealServer.getTermination()` completes once the server stops running. The SDK doesn't restart the engine: report the failure in your application's [health check](https://help.revealbi.io/web/java-health-check/) so your platform restarts the application.
- **Dashboard filters can now be reordered in Edit Mode**, from the filter's menu (**Move left**, **Move right**, **Move to start**, **Move to end**), with **Ctrl + Shift + Left Arrow**, **Right Arrow**, **Home** or **End** (**Cmd** also works on macOS), or by dragging the filter. The order decides which filters cascade into which, so a move can remove selected values that a filter no longer offers. `RVDashboard.filters` follows the new order, and `RVDashboard.onFiltersChanged` fires on each move. See [Reordering Dashboard Filters](https://help.revealbi.io/user/filters-dashboard/#reordering-dashboard-filters).

### Improvements

- The Data Grid now shades every other row, which makes wide grids easier to read across. The shading is on by default, with colors the grid derives from the theme's row background, darker on light themes and lighter on dark themes. There is no setting to turn it off or to change its color. Cells with a conditional formatting background keep that background, and PDF and image exports show the shading too. See [Row Shading](https://help.revealbi.io/user/chart-types/grid-chart/#row-shading).
- The ASP.NET SDK packages (`Reveal.Sdk.AspNetCore`, `Reveal.Sdk.Data`, the `Reveal.Sdk.Data.*` data source packages and `Reveal.Sdk.Cache.Redis`) now include a .NET 10 build next to the .NET 8 one. Projects that target .NET 10 use it automatically, and .NET 8 projects keep working unchanged.
- The Java and Node.js SDKs now run their engine on .NET 10. The engine includes its own runtime, so there is still nothing to install.

### Breaking Changes

#### Java and Node.js
- On Linux, the engine now requires glibc 2.27 or later, as .NET 10 does (Ubuntu 18.04 or later, for example). Distributions with an older glibc, such as Ubuntu 16.04, can no longer start the engine.

#### Node.js
- The Node.js SDK now requires Node.js 22.12 or later, because a library it uses to download and start Chromium for exports requires it. On Node.js 16.13 to 22.11, Yarn 1 stops the install with an engine error, and so does npm with `engine-strict=true` (`EBADENGINE`). Plain npm installs with a warning. On most of these versions, the application then does not start: `require('reveal-sdk-node')` fails with `Error [ERR_REQUIRE_ESM]: require() of ES Module ... not supported`, even if the application never exports. Upgrade to Node.js 22.12 or later (22, 24 or 26). If you cannot upgrade yet, pin the previous `reveal-sdk-node` version exactly, without `^` or `~`.

#### ASP.NET
- In a .NET 10 project, `Reveal.Sdk.AspNetCore` now depends on version 10.0.0 or later of `Microsoft.AspNetCore.Mvc.NewtonsoftJson`, `Microsoft.Extensions.Hosting` and `Microsoft.Extensions.ObjectPool`. A .NET 10 application that references an older version of one of them no longer builds, and fails with `error NU1605: Detected package downgrade`. Update the reference to 10.0.0 or later, or remove it. .NET 8 projects are not affected.

### Bugs

#### Java

- After the engine process stopped, the server answered every request with 503 but gave the application no way to detect it, so health checks kept reporting it as healthy. It now reports the failure through `IRevealServer.getStatus()`.
- Server-side exports now fail with an `ExportException` when the export fails on the server. Previously, `export` and the `exportTo...` methods that write a file returned the error text in place of the file path. If your code checks the returned path, handle the exception instead, as shown in [Server Export](https://help.revealbi.io/web/server-export/?code=java#example-exporting-on-the-server).

#### Node.js

- The first export on a machine with no Chromium no longer hangs after "Chromium download finished" on Node.js 24.16, 24.17 and 26.1 or later.

## 2.3.2 (November 12, 2026)

### Improvements

- Export in the ASP.NET and Java SDKs now uses Playwright 1.64.1, which bundles Node.js 24.22.1 with the [October 2026 Node.js security fixes](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases).
- The Redis cache and MongoDB packages now include their XML documentation, so IDEs show the API descriptions.

### Breaking Changes

#### All Platforms
- Server startup now fails when the new data engine is enabled and the legacy cache is disabled, either directly or by enabling cache encryption. The new engine needs the legacy cache. Before this release, such a server started, and visualizations that convert dates to a time zone or use `applyTimeZone()` failed. Keep the legacy cache enabled, which is the default, or disable the new engine on both the client and the server.

#### ASP.NET and Java
- Export no longer runs on macOS 11.0 to 13.4, because the bundled Node.js 24 requires macOS 13.5 or later (see [Platform support](https://nodejs.org/en/blog/migrations/v22-to-v24) in the Node.js migration guide). To keep exporting on these macOS versions, install Node.js 22 and set the `PLAYWRIGHT_NODEJS_PATH` environment variable to its `node` binary before the server process starts. In Java, set it for the Java process: the SDK passes it on to the engine.

#### ASP.NET
- An application that also references `Microsoft.Playwright` older than 1.64.1 no longer builds, and fails with `error NU1605: Detected package downgrade`. Update the reference to 1.64.1 or later, or remove it.

### Bugs

#### All Platforms
- Column filters of paged grids now work on fields whose names contain spaces. Before, the list of filter values stayed empty, and the server answered "Field not found".
- On Snowflake, a sum of a division of integers that runs in the database no longer rounds each row to six decimals.
- Server-side Excel exports now fill in the period heading of sparkline columns, and show the difference heading in the export language.

#### Java
- The Java SDK now uses the legacy cache by default, as the ASP.NET and Node.js SDKs do. With the default settings, time zone conversion and `applyTimeZone()` failed.
- The callback server now listens on 127.0.0.1 only.

#### Node.js
- The server SDK now installs Chromium outside the application folder, so tools that watch the folder, such as nodemon, no longer restart the application during the install. Two processes no longer install Chromium at the same time, and a failed export no longer crashes the server.

## 2.3.0 (November 5, 2026)

### New Features

- **Dashboards can now be shown in a [time zone](https://help.revealbi.io/web/time-zones/) other than the browser's**. Set `RevealSdkSettings.timeZone` to an `RVTimeZone` member or to any IANA time zone name: relative date filters and `currentTimeZone()` use it, and every DateTime field read from the data source is converted to it on the server, with no changes to dashboards or data sources. Setting it on an open dashboard reloads the data in place, keeping filter selections and the maximized visualization. Server-side exports take the time zone from the `TimeZone` export option, and use UTC when it isn't set. Dashboards that convert dates with `applyTimeZone()` should drop that formula when a time zone is set: the field it reads is already converted, so the formula converts it a second time.
- **[Row-level security](https://help.revealbi.io/web/row-level-security/) is now available in the ASP.NET, Java and Node.js server SDKs**. Set a row filter on a data source item in your data source provider, and Reveal applies it to every query that reads the item: visualizations, totals, filter value lists, blended data and exports. User context values are sent as query parameters, the filter never reaches the client, and when a filter can't be applied the request fails instead of returning unfiltered rows. Row filters work with the data sources listed in [Feature Support by Data Source](https://help.revealbi.io/web/datasources/#feature-support-by-data-source).
```csharp
sqlItem.RowFilter = RowFilter.FieldEqualsContext("TenantId", "tenant_id");
```
- **Excel and CSV exports no longer send the visualization data from the browser back to the server, so large grids no longer fail at the server's request size limit**. The client sends only the dashboard, with its filters and sorting, and the server runs the queries itself. Paged grids are read page by page (`DataSourceQueryPageSize` in the export configuration, 1,000 rows by default) and written through temporary files on the server, so grids export completely, up to Excel's limit of 1,048,576 rows per sheet. On ASP.NET and Node.js, cancelling the export stops the server work. A visualization whose data can't be read gets a sheet with the error instead of failing the whole export.
- **Grid PDF exports now apply conditional formatting as the dashboard shows it**: background and text colors, bold, italic and strikethrough text, and icons.
- **Excel exports now keep the chart legend at the bottom when the dashboard shows it there**. Excel always centers a legend above or below a chart, so a left- or right-aligned legend exports centered.
- **Excel exports now keep large-number formatting**: a value shown as `1.23M` exports with the number format `0.00,,"M"`, and the cell keeps the exact value.
- **Next N days** date rules can now include today: `new RVDateRule(RVPeriodRelation.Next, 7, RVPeriodType.Day, true)` covers today and the next six days. Without the last argument, the period starts tomorrow, as before. Available in the JavaScript client and in the ASP.NET, Java and Node.js server SDKs.
- In the `onUrlLinkRequested` callback, `args.url` now holds the resolved URL of the clicked row, and the new `args.urlTemplate` holds the URL template configured in the dashboard. This applies to Grid, Pivot and Sparkline hyperlink columns. Returning a template from the callback still works: Reveal resolves it before navigating.
- The Oracle connector now runs on the v2 engine. This brings the following:

1. Aggregations run in Oracle. New Oracle data source items use server-side aggregation by default. Existing dashboards keep their current behavior. To switch a visualization, turn on `Process data on server`.
2. SQL injection protection. The connector quotes identifiers and passes values as query parameters.
3. Parameterized custom queries. Custom queries can use @Name placeholders with CustomQueryParameters.
4. PL/SQL BOOLEAN procedure arguments. Stored procedures with a BOOLEAN argument now receive a real boolean value.
6. These functions now work correctly on Oracle - LOG, LOG10, HOUR, MINUTE, SECOND, MILLISECOND on DATE columns, DATEDIFF, FIND, MONTHNAME, MONTHSHORTNAME
- `RVPostgresDataSource` has two new TLS settings: `SslMode` (`Disable`, `Allow`, `Prefer`, `Require`, `VerifyCA` or `VerifyFull`, with the same meaning as PostgreSQL's `sslmode`) and `SslRootCertificate`, the path to a PEM CA certificate on the server. They're server-side only: set them in your data source provider. When they aren't set, connections behave as before.
- SQL data sources have two new server-side settings, in seconds: `CommandTimeout`, how long a query may run, and `ConnectionTimeout`, how long to wait for a connection. They're available on PostgreSQL, Amazon Redshift, MySQL, MariaDB, SQL Server (including Azure SQL and Azure Synapse), Oracle, Snowflake and Sybase. Set them in your data source provider. When they aren't set, each connector keeps its current timeout.
- The Node.js and Java SDKs now support in-memory data sources. Supply the data with the `dataProvider` option in Node.js, or with `RevealServerBuilder.setDataProvider` in Java.
- The web SDK now applies the `italicFont` and `boldItalicFont` theme settings, and one font family can be assigned to several style slots, with Reveal picking the matching weight and style for each. If you already set `italicFont` or `boldItalicFont`, grid cells with an italic conditional formatting style change appearance after upgrading. See [Theme Fonts](https://help.revealbi.io/web/theming-fonts/).
- When the [Redis cache](https://help.revealbi.io/web/caching/#redis-cache) is enabled, it now also stores XMLA and Cube metadata and the value lists of dashboard and quick filters.
- **Charts now render every series in the data**. Previously, standard charts showed at most 30 series and stacked bar and column charts at most 100, and the rest were dropped without a warning.
- Tooltips now open to the bottom right of the mouse pointer, flipping to stay within the page near its edges.
- The DataGrid now has a 1-pixel border on all four sides. Previously, it showed only a bottom border, and only when the grid had summaries.
- [AI Agent Skills](https://help.revealbi.io/web/ai-agent-skills/) are available for AI coding assistants such as Claude Code, GitHub Copilot, Cursor and Codex: `reveal-embed` helps embed Reveal in your application, and `reveal-dashboard-authoring` creates and edits `.rdash` files with the Reveal DOM.

### Improvements

- The new data engine is now the default on both the client and the server. It pushes aggregation, filters, joins and paging down to the data source wherever the connector supports them, and [time zone conversion](https://help.revealbi.io/web/time-zones/) and [row-level security](https://help.revealbi.io/web/row-level-security/) require it. A few results can differ from earlier versions: calculated fields that use `ROW`, `PREVIOUS` or the deprecated aggregation functions are rejected with an error, strings sort in the data source's collation, and an average over integer values on SQL Server and Redshift keeps its decimals. To keep the previous engine, turn the new one off on both sides: call `RevealSdkSettings.betaFeatures.disable("engine2Enabled")` on the client, and turn off `Engine2Enabled` in ASP.NET, `setEngine2Enabled` in Java or the `engine2Enabled` option in Node.js. With the previous engine, visualizations that convert dates to a time zone, and requests for an item with a row filter, fail with an error.

#### AI
- [Dashboard generation](https://help.revealbi.io/ai/chat/) now creates every visualization type Reveal supports and can add post-calculated fields. A generated dashboard can also use several data sources, and one visualization can join data from more than one of them, with the same restrictions as blending in Reveal.
- A [profile authorizer](https://help.revealbi.io/ai/profile-selection/) (`IAIProfileAuthorizer`) decides which AI profiles each user may request, typically from the user's plan, so each of your customer plans can get its own models.
- The [quota gate](https://help.revealbi.io/ai/quota-gate/) (`IAIQuotaGate`, or the `quotaGate` and `quotaSettle` callbacks in Node.js and Java) checks every AI call made for a user before tokens are spent and settles the actual token usage after it. Background work, such as metadata enrichment and datasource ranking, isn't checked or settled by default; on ASP.NET, set `RevealAI:Gate:IncludeSystemCalls` to `true` to include it. A denied call never reaches the provider, and the client gets a `RevealAIError` with a stable code, such as `ai.quota_exceeded`, that your app can turn into an upgrade prompt.
- [Usage tracking](https://help.revealbi.io/ai/usage-tracking/) creates a record of every AI call, with its token counts, user, intent, profile and model, and hands it to your own store through an `IAIUsageSink` or the `usageSink` callback. Delivery to the sink is best effort, so bill from the quota gate, not from the sink. Records never contain prompt or response text.
- [Observability](https://help.revealbi.io/ai/observability/) works without setup: the ASP.NET server logs every AI call and counts it in OpenTelemetry metrics, and each response reports its profile and token usage.
- [Dynamic profiles](https://help.revealbi.io/ai/byok/) (preview) let each user bring their own key (BYOK) and model. Declare them with `AddDynamicProfile` in ASP.NET, `addDynamicProfile` in Java or the `dynamicProfiles` option in Node.js. Reveal doesn't store the keys.
- Prompts now put the instructions and schema first and each turn's content last, so the provider's prompt cache covers more of every request. Prompt caching is on by default for Anthropic (`RevealAI:Providers:<name>:PromptCaching`). Later turns of a chat no longer resend every earlier dashboard version, so input tokens stop growing with each turn.
- `ChatResponse` has a new `intent` field with the intent that actually ran, such as `generation-build-report` or `widget-analysis`. It can differ from the requested intent, for example when an edit request has no dashboard and builds a new one, so your UI can react to what the turn did.
- On ASP.NET, `RevealAIOptions.RequestBudget` (`RevealAI:RequestBudget`) limits how long a chat request may run (`MaxDuration`) and how many repairs (`MaxRepairs`) and fallbacks (`MaxFallbacks`) a dashboard generation may make. No limit applies by default, and a request that runs out fails with the dashboard as it was.
- Chat and insights requests now send the AI client's `timeZone`, or the browser's time zone when it isn't set, so the filter values and widget data the AI reads are in the same zone as the dashboard.
- The metadata generation endpoint (preview), `POST /api/reveal/ai/metadata/generate`, accepts a `targets` list to generate metadata for only some data sources, databases or tables.

### Breaking Changes

#### All Platforms
- The Snowflake connector no longer supports username and password authentication. Return an [`RVKeyPairDataSourceCredential`](https://help.revealbi.io/web/authentication/#key-pair-authentication) from your authentication provider instead.
- A blend of two Amazon Redshift data sources on the same cluster (same host and port) now runs as one cross-database query on the main data source's connection, instead of reading each side and joining them in Reveal. The joined tables are read with the main data source's credentials and grants, and a custom query item of the joined data source must name its tables with their three-part name (`database.schema.table`). Redshift runs cross-database queries only on RA3 nodes and Redshift Serverless, so on a DC2 or DS2 cluster this blend, which worked before, now fails.
- A function called with invalid arguments, such as an argument of the wrong type, the logarithm of a negative number or a modulo by zero, no longer returns an empty value. The result depends on the data source and can be an error. Guard such expressions, for example `IF([Value] > 0, LOG10([Value]), EMPTY())`.
- The search box of dashboard filters and quick filters now searches only string fields. On numeric and date fields, the search term is ignored and the first page of values is shown. Before, search on other field types worked or not depending on the data source, and never when Reveal ingested the data. To make a field searchable, expose its value as a string column.

#### Java and Node.js
- When your code behind an extension point throws, for example in a data source provider, an authentication provider or a dashboard provider, the request now fails, as it does in ASP.NET. For data requests, the error shown to the user includes a correlation id, which the server also logs with the exception. Previously, the Node.js SDK logged the exception and went on with the data source item as the client sent it.

#### Node.js
- `advancedSettings` must now be a `Map`, its declared type. Before this release, a `Map` was serialized as an empty object and never reached the engine, so a plain object was the only form that worked. A plain object now fails at startup with `object is not iterable`.

### Bugs

The list below covers the main fixes. For additional resolved issues, see the [public bugs closed on GitHub between September 1 and November 5, 2026](https://github.com/RevealBi/Reveal.Sdk/issues?q=state%3Aclosed+closed%3A2026-09-01..2026-11-05+type%3ABug+reason%3Acompleted).

#### All Platforms
- Grid and Pivot PDF exports no longer truncate text at 200 characters. They now follow the [`MaxStringCellSize`](https://help.revealbi.io/web/data-size-limits/#maxstringcellsize-and-long-text-values) setting (256 characters by default), as the dashboard does.
- PDF exports now match the dashboard's layout, and charts with no data show the "no data" message.
- Fixed maps that were blank in server-side exports or captured before they finished loading.
- Fixed Excel exports that failed on a chart title with an apostrophe, or needed repair when a currency symbol contained letters, such as `USD`.
- Headless PDF, PowerPoint and image exports now delete their temporary files when the returned stream is closed or the export fails. In Java and Node.js, the engine's temporary file is also deleted when the returned stream is closed.
- A DataGrid with truncated data now sorts, groups and filters on the server. Column summaries are hidden while a grid is processed on the server, because they would show wrong totals.
- Applying changes from a DataGrid column menu no longer submits a form that contains the dashboard, which reloaded the page.
- KPI vs Time visualizations with a category no longer pair values with the wrong category, or drop categories, when the two periods return their categories in a different order.
- Setting `canAddDashboardFilter` or `canAddDateFilter` before `RevealView.dashboard` no longer throws.
- Tab and Shift+Tab follow the host page's focus order again.
- `RevealView` now releases its listeners when it's removed, so switching dashboards no longer slows down over a session.
- Field labels from `RevealSdkSettings.localizedStringsProvider` no longer revert to the column names when the data source is refreshed or changed in the visualization editor.
- The dialog that opens when you edit a data source in the visualization editor now shows the custom icon returned by `onAssetRequested`, as the data source selection dialog does.
- Fixed PostgreSQL `uuid` filters, Redshift `DATEDIFF` on `date` columns, Oracle `TIMESTAMP WITH TIME ZONE` values and unmatched rows in ClickHouse blends.
- Fixed a SQLite cache key collision that made paged grids show the first page on every page.
- Fixed the server's default time zone on Linux and macOS, which could fail with "Unknown time zone".
- A data source item whose data source isn't in the request is now refused with "The data source was not found."
- Hardened the server-side export endpoint, which now returns 400 for a request body that isn't JSON.

#### ASP.NET
- `Reveal.Sdk.Data.Sybase` now declares its dependency on `System.Data.SqlClient`, so Sybase requests no longer fail in apps that don't reference it.

#### Java and Node.js
- The server SDK no longer forwards client-sent `RevealBI-` headers to the engine, and the engine's internal endpoints accept only requests from the server SDK.
- The server SDK now passes its startup options, which can include secrets, to the engine process through standard input instead of command-line arguments, which other local users could read.

#### Node.js
- Headless PDF and image exports now use the user's language.

## 2.2.0 (September 3rd, 2026)

### Breaking Changes

- The `newTooltip` beta feature flag has been removed. Hover tooltips are now the default, so any call that enables the flag can be deleted.
- The new DataGrid is now the default grid visualization for the Reveal SDK. Existing Grid visualizations render with the new DataGrid without any dashboard changes. To continue using the legacy Grid, disable the `newDataGrid` feature flag. When conditional-formatting rules overlap on the same cell, the new DataGrid applies all matching rules in list order, with later rules taking precedence for overlapping formatting properties. This behavior differs from the legacy Grid and may affect dashboards that rely on overlapping rules after upgrading.

### New Features

- Charts now support user-authored [annotations](https://help.revealbi.io/user/chart-annotations/), with a dedicated editor and styling options. Point, slice, and strip annotation types are available on the category chart family, and annotations are saved with the dashboard so every viewer sees the same note in the same place.
- The Grid, Pivot, Sparkline, and new DataGrid visualizations now support [hyperlink columns](https://help.revealbi.io/web/hyperlink-columns/), with URL and dashboard linking and field-token substitution. Cell and row context is passed to the dashboard-linking callback.
- The redesigned [tooltip](https://help.revealbi.io/web/tooltips/) is no longer in beta and is now the default. Tooltips appear on hover for every visualization type that supports them, and tooltip actions such as drill down and filtering are available directly from the tooltip. Use `RevealView.showTooltips` to turn them on or off. In addition, we’ve resolved the remaining known issues with tooltip behavior, providing a more consistent experience across all visualization types.
- Visualization column hyperlinks and row-level actions now support relative URLs, which are normalized automatically when the URL field loses focus.
- The [new DataGrid visualization](https://help.revealbi.io/web/beta-features/#newdatagrid) is now the default grid for the Reveal SDK, and it also supports interactive filtering through a "Filter By" action on eligible cells.
- `RVDashboard` now exposes methods for loading a dashboard from JSON and serializing it back:
```typescript
const dashboard = RVDashboard.loadFromJson(json);
revealView.dashboard = dashboard;

const asObject = revealView.dashboard.toJson();
const asString = revealView.dashboard.toJsonString();
```
- When selecting a SQL-based data source, the metadata screen now displays the data source title instead of the database name.
- The SQLite and DuckDB connectors now support parameterized custom queries.
- The PostgreSQL connector now supports stored procedures.
- Snowflake now supports `applyTimeZone` function.
- MongoDB connector: fields missed by schema inference can now be used explicitly.
- MongoDB query performance and join handling have been improved.
- Tables, views, and stored procedures are now sorted alphabetically for SQL data sources.
- Error messages for invalid data source URLs are now clearer.
- General Japanese resource strings have been reviewed and corrected for consistency.

### Bugs

#### All Platforms
- Fixed a crash when sorting an XMLA data source by caption.
- Fixed stale data in paged Grid Excel and CSV exports.
- Fixed a crash when repeatedly closing the data filter dialog.
- Fixed `SortInterval` in the SQLite connector to match the engine implementation.
- Fixed MSSQL pagination failing when the query has no `ORDER BY` clause.
- Fixed Excel data labels for calculated fields using default formatting.
- Fixed several issues in SSRS.
- Tooltips now follow the field's thousands-separator setting.
- Fixed handling of subqueries without join nodes.
- Refreshing a data filter's value list now re-fetches the values.
- Fixed section fields when data blending is used.
- Fixed a blank radial chart.
- Fixed incorrect results returned by the `Find` function.
- Fixed an issue in the KPI visualization.
- Fixed a bug in grid paging.
- Fixed bold conditional formatting in the DataGrid, which previously applied only italic styling.
- Fixed DataGrid date and time cells falling back to an unformatted value when the column had no explicit date format.
- Column summaries that are configured but hidden are no longer displayed in the DataGrid.

#### ASP.NET
- Fixed an `Unexpected UserContext instance type` error when auto-loading date filter parameters.

## 2.1.0 (July 7th, 2026)

### Breaking Changes

- Removed the legacy `$.ig` and `RevealApi` global objects.

### New Features

- New data source: SQLite, with support for custom queries.
- New data source: Cube.
- New data source: DuckDB, with support for file and MotherDuck databases, custom queries, and stored procedures (DuckDB macros).
- Most database connectors have been migrated to a new (v2) connector architecture, which adds built-in SQL injection protection.
- The [new DataGrid visualization](https://help.revealbi.io/web/beta-features/#newdatagrid) (`newDataGrid` beta feature) now supports sorting, grouping, and filtering when attached to a paged data source, bringing it closer to parity with the classic grid's paging experience.
- Linear gauge, radial gauge, and bullet graph visualizations have an updated UI and are no longer in beta.
- Additional keyboard navigation and accessibility improvements for Pivot, Grid, and Sparkline visualizations, plus full keyboard navigation support in Edit Mode.
- SQL Server data source: added support for the `ApplicationIntent=ReadOnly` and `MultiSubnetFailover` connection options.
- Updated date filter UI. "Add Filter" is now hidden when all fields are already filtered.
- `additionalHeadersProvider` now supports an async implementation:

```typescript
RevealSdkSettings.setAdditionalHeadersProvider(async (url: string) => {
  const token = await refreshTokenIfNeeded();
  return { Authorization: `Bearer ${token}` };
});
```

- Excel export now supports number formatting.
- MongoDB connector: added support for `allowDiskUse`.
- Improvements to custom visualization templates.
- Added `empty-data` text to the DataGrid visualization, and updated the empty-state icon shown for the first visualization added to a dashboard.

#### AI
- Introduced the first iteration of metadata enrichment, enabling automatic completion of the metadata catalog using AI. Disabled by default.
- Added support for connecting multiple custom AI providers (Node and Java, C# already had it)
- Migrated the Anthropic provider to the official Anthropic SDK.
- Metadata layer improvements, including hot reload / partial regeneration, per-user context support, and a new pluggable metadata storage provider.
- Exposed a `networkTimeout` option for built-in connectors.
- Fixed date range handling for specific named quarters and months in dashboard generation.

### Bugs

#### All Platforms
- Fixed a crash in the TreeMap visualization caused by stale interaction data.
- Fixed a missing tooltip in the Pivot visualization.
- Fixed field-based conditional formatting for hidden and calculated fields.
- Fixed the Grid visualization not showing its "no data" message.
- Fixed hierarchy expansion when consecutive levels contain identical values.
- Custom visualizations are no longer hidden when the context menu is open.
- Fixed `RevealView` reverting a dashboard to its pre-edit state.
- Fixed negative percentage formatting.
- Fixed selected date values not propagating correctly during XMLA-to-tabular conversion.
- The "Filter By" context menu option is now hidden when already filtered by that field.
- Fixed incorrect query results when filtering by a hidden value field.
- Fixed several issues with filter value selection.
- Fixed data ranges in bubble chart Excel exports.
- Fixed image export incorrectly restoring a stray dashboard close button.
- Fixed loading XLSX files that use prefixed namespaces or absolute relationship targets.
- Fixed filter and maximize issues in Embedded Dashboard.
- Improved maximize reliability.

#### Java
- Fixed an issue that would cause an error when defining BigQuery data source items in Java.

## 2.0.0 (May 14th, 2026)

### Breaking Changes

#### All Platforms
- The legacy Java and WPF engine backends have been removed.
- Legacy chart types have been removed.
- The deprecated `DateFilter` property has been removed from `RevealView`, `RVDashboard`, `RVDateDashboardFilter`, `RevealSettings`, `IExportOptions`, and related classes.
- `RVDashboardThumbnailView` has been deprecated in favor of the new `RVThumbnail` class.
- SQL Server-based connectors now use the official Microsoft SQL Server client library, which requires trusted TLS certificates by default. If your SQL Server, Azure SQL, or Azure Synapse connection uses an untrusted or self-signed certificate, set `TrustServerCertificate` during the data source setup.

#### Node
- The `dateFilter` property has been removed from the headless export options. Use the `filters` array with `RVDateDashboardFilter` and `RVDateRule` instead.

#### Java
- The Java SDK now requires Java 17 or higher.
- The Java SDK now uses the `io.revealbi:reveal-sdk-servlet` Maven artifact and a servlet-based setup with `RevealEngineServlet`.
- The Java SDK supports Linux, Windows, and macOS, with both x64 and arm64 architectures.
- If you use Jetty as your server, its version might conflict with the Jetty version used internally by Reveal SDK, which is currently 12.0.12.

### New Features

#### All Platforms
- New data source: Azure CosmosDB.
- New data source: ClickHouse.
- Conditional formatting can now be applied based on field values for Grid, Pivot, Bar, Column, and Text visualizations. In addition to comparing against a fixed (static) value, conditional formatting rules support comparing a field's value against **another field** in the same visualization. The formatting is then evaluated independently for each row based on that row's actual data. [Read more.](https://help.revealbi.io/user/fields/conditional-formatting/).
- New `RVThumbnail` class for programmatically generating thumbnails of dashboards and individual visualizations. It replaces the deprecated `RVDashboardThumbnailView` API and supports runtime theme changes.

```typescript
import { RVThumbnail } from "reveal-sdk";

async function renderThumbnail() {
  await RVThumbnail.fromDashboard("#thumbnail", "Sales");
}

renderThumbnail();
```

- The DataGrid visualization now supports cell selection, multi-cell drag selection, and copying cell values to the clipboard via Ctrl+C, along with an updated column header, alternate row, and cell border design.
- `RevealView` is now available as a standalone npm package.
- The cell limit setting has moved from `$.ig.RVUtility.prototype.maxCellsRestriction` to `RevealSdkSettings.maxCellsRestriction`.
- Keyboard navigation is now enabled by default. Widget titles and interactive elements include improved ARIA attributes for screen readers.
- A draggable splitter has been added to the visualization editor between the chart and data areas.
- Integrated authentication for SQL Server connections has been improved.
- Data agent connection recovery has been improved to handle network interruptions more reliably.

#### Java
- The Java SDK now has feature parity with the .NET SDK for connectors and extension points, with the exception of `InMemoryDataProvider`, which will be ported to Java in a future release.
- The Java SDK now supports Redis caching via `RVRedisOptions`.
- `DefaultDashboardTheme` is now supported.
- Headless export now supports CSV format.

```java
CsvExportOptions options = new CsvExportOptions();
options.setUseFormattedValues(true);
CompletableFuture<InputStream> result = dashboardExporter.exportToCsv("dashboardId", null, options);
```

- `IRVDataModelProvider` is now available as a beta API, enabling custom field schemas, calculated fields, and custom measures — matching the existing .NET implementation.

```java
public class MyDataModelProvider implements IRVDataModelProvider {
    @Override
    public CompletableFuture<List<RVDataModelField>> editSchema(RVDataSourceItem dataSourceItem, List<RVDataModelField> schema, IRequestContext requestContext) {
        // customize field schema
        return CompletableFuture.completedFuture(schema);
    }

    @Override
    public CompletableFuture<List<RVDataModelCalculatedField>> getCalculatedFields(RVDataSourceItem dataSourceItem, IRequestContext requestContext) {
        // inject calculated fields
        return CompletableFuture.completedFuture(null);
    }

    @Override
    public CompletableFuture<List<RVDataModelMeasure>> getMeasures(RVDataSourceItem dataSourceItem, IRequestContext requestContext) {
        // inject custom measures
        return CompletableFuture.completedFuture(null);
    }
}
```

- Cache settings previously only available in .NET — including `maxDownloadSize` and `maxInMemoryCells` — are now exposed in the Java SDK.
- `RVDateRule` is now available for headless export date filters.

```java
ExportOptions exportOptions = new ExportOptions();
exportOptions.getFilters().add(new RVDateDashboardFilter(new RVDateRule(RVPeriodRelation.TO_DATE, RVPeriodType.YEAR)));
```

#### Node
- `IRVDataModelProvider` is now available as a beta API, enabling custom field schemas, calculated fields, and custom measures — matching the existing .NET implementation.

```ts
class MyDataModelProvider implements IRVDataModelProvider {
  async editSchema(userContext, dataSourceItem, schema) {
    // Modifies existing fields in the schema (e.g. changing defaultAggregation, label, or description). Return the modified array to apply changes, or null to keep the original.
    schema.find(f => f.name === "Discount").defaultAggregation = RVDashboardAggregationType.CountDistinct;
    schema.find(f => f.name === "UnitPrice").label = "Price per Unit";
    return schema;
  }
  async getCalculatedFields(userContext, dataSourceItem) {
    // Injects new computed fields using expressions that reference existing field names (e.g. [UnitPrice] * [Quantity]). These show up as additional fields in the visualization editor.
    return [{ name: "LineTotal", type: RVDashboardDataType.Number, expression: "[UnitPrice] * [Quantity] * (1 - [Discount])" }];
  }
  async getMeasures(userContext, dataSourceItem) {
    // Injects custom aggregate measures using expressions like sum(...), sumif(...), or PREVIOUS(...). These appear as available measures when building visualizations.
    return [{ name: "Total Revenue", expression: "sum([UnitPrice] * [Quantity])", description: "Revenue before discount" }];
  }
}
```

- Cache settings previously only available in .NET — including `maxDownloadSize` and `maxInMemoryCells` — are now exposed in the Node SDK.

```ts
const revealOptions: RevealOptions = {
    maxDownloadSize: 200 * 1024 * 1024,
    maxInMemoryCells: 10_000_000,
};
```

- `RVDateRule` is now available for headless export date filters. The `dateFilter` property has been removed — use `filters` instead.

```ts
const exportOptions = new ExportOptions();
exportOptions.filters = [new RVDateDashboardFilter(new RVDateRule(RVPeriodRelation.ToDate, RVPeriodType.Year))];
```

### Bugs

#### All Platforms
- Not all chart series were rendered, and hovering on a combo stacked series caused a crash.
- Keyboard focus was lost when a dashboard finished loading.
- Gauge visualization did not clamp to its maximum value when the data value exceeded it.
- Concurrent calls to `overrideLocale` could produce incorrect behavior.
- `parseISODate` was not available in the TypeScript-only build.
- Thumbnail generation failed for certain chart types.
- Localization did not work correctly when using module bundlers.
- The `RevealView` constructor did not correctly accept a CSS selector string — only DOM elements worked.
- Date fields were assigned an incorrect column type in `RVJsonSchemaConfigBuilder`.
- A null reference crash occurred in the pivot field editor when `Data` was not set.
- Opening conditional formatting rules with null or empty color properties caused a crash.
- Mismatched filters caused headless export to fail.
- An error occurred when navigating back after following a dashboard link.
- MongoDB `VerifyConnection` was failing unexpectedly.
- A regression caused `filterValueChangedEvent` to not fire correctly.
- The "titles in first row" parameter for Excel data source items was being incorrectly set.
- Missing title in the datasource selector dialog.
