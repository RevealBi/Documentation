---
title: How to Use Choropleth maps for Visualization
_description: Find out how to use Choropleth maps to depict statistical data in geographical areas.
---

# Choropleth Maps

Choropleth maps are widespread thematic maps meant to depict statistical data in divided geographical areas or regions. Each area on the map is filled with a uniform color in relation to a data variable.
Further in this topic, areas on the map are also called *regions* or *shapes*.

![A choropleth map showing 2016 general elections in the US](images/presidential-election-2016-map-example.png)
In Reveal, the map type displayed for the choropleth is a standard political map, i.e. the individual shapes in the map can be continents, countries, states, counties, political unions, etc.

The map supports the three different coloring schemes listed below.

  * The *Single color* scheme styles all shapes containing data with the same color. Shapes with no data are greyed out.

  * The *Range of values* scheme styles the shapes using one of seven colors, where colors progressing light to dark represent data values from low to high.

  * The *Map Color* scheme assigns a theme color to each unique identifier in the *Map Color* field. With this scheme, the shape ends up being styled based on the identifier with the highest/lowest value for that shape - see [this example](#using-the-map-color-to-create-a-multi-color-choropleth-map).

Find how to set the color of your map in the [Choropleth Map Settings](settings-choropleth-map.md) topic.

The choropleth map in Reveal also allows you to [drill down](#drilling-up-and-down-hierarchy-levels) through your hierarchical data.

## Using the Choropleth Map Visualization

Typically, choropleth maps are used to present in a digestible manner public reporting, statistical analysis, and any other information, for which boundaries are important. The choropleths are great for displaying densities (ratios) of quantities, making comparisons of regions, examining trends, discovering patterns and anomalies. For example, you can use the choropleth to find regions on the US map with higher obesity rates, or show how homicide percentage vary across Europe.

Be careful how you use your data with a choropleth map. Sometimes you will want to compare regions that are too different in terms of magnitude. Then, it's best to present your data as *rates/ratio* (percentage) and not in raw counts (numbers) to make the insight realistic.

If, for example, you compare traffic deaths in different countries only by raw counts, you will receive misleading results due to the population factor. More densely populated countries like China would always be colored in darker colors because of bigger raw counts.

Below, you can see a map, showing traffic deaths per 100 000 population in Eastern Asia. Here, you can make realistic conclusions about the driving culture of Asian countries, avoiding the chance to be deluded by the population of bigger countries.

![A choropleth map of Eastern Asia showing traffic deaths per 100 000](images/road-traffic-deaths-eastern-asia-example.png)

Your choice of data for the choropleth map visualization highly depends on the insight you want to provide. If you aim to present the spread of a contagious disease through a region, then the use of raw counts may be more appropriate.


## Data Requirements for Location Data

Reveal has a great variety of predefined maps available for your choropleth visualizations. The minimum information required to provide in your data set is:

  - Quantitative data (values) for a given location.

  - Location names.

*Location names* column in your data set has to match the actual geographic units on the selected map. For example, if you choose the USA map, you need to provide a column in your data set containing state names.

To have your location column recognized by Reveal, provide the locations' full names, [ISO 3166-1 alpha-3](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-3) three-letter country codes, or two-letter USPS abbreviations for US states. ISO 3166-1 alpha-2 country codes, such as `US` or `GB`, aren't recognized. Some common country abbreviations, such as `UK` and `UAE`, are also recognized. Be consistent with the format you provide and don't mix full names and abbreviations.

Find more specific information about the Location format and requirements in [How to prepare Your Data for a Choropleth Map](location-data-requirements.md).

## Creating a Choropleth Map

In the example below, we will use a choropleth map to analyse the results of the last presidential elections (2016) in the United States.

To follow this walkthrough, download the <a href="/data/2016_November_General_Election.xlsx" download>2016 November General Election</a> spreadsheet, upload it to a cloud provider and follow the steps below.

1. Connect to the cloud provider where you uploaded the spreadsheet.

2. In the visualization editor, select the *Choropleth Map* visualization:
![Select choropleth map visualization from the list of chart types](images/chart-types-choropleth.png)
3. In the *Choropleth Data* section, select the US States map from the *Map* dropdown menu. An outline of the United States map will be displayed on the screen.
![List of available maps](images/list-available-maps.png)
4. In the *Location* placeholder, drop the *State* or *State Abv* filed. Both of them contain a list of the US states' names.

5. For *Values*, select the field containing the quantitative data you want to map. For this example, we will use the *Total Votes (%)*, containing the voting rates in every state.

6. Format the *Value* field to show percentage. Select the *Total Votes (%)* under *Value* ⇒ *Formatting* ⇒ *Type* ⇒ *Percent*.

7. You can add a filter when you choose a field in the *Data Filters* placeholder. *(Optional)*

As a result, you can see the USA map, divided into states. The larger the percent of voters in a state, the more intensive the blue color of the state is.

![Choropleth map visualization](images/choropleth-visualization-example.png)

## Using the Map Color to Create a Multi-Color Choropleth Map

You can alternatively set the *Map Color* property to control the color of each area on the map. This is useful to reflect things like which candidate or party had the most/least votes in an area.

![A choropleth map using the color category](images/color-choropleth-map-example.png)
In the example above, Donald Trump, Hilary Clinton, and "Other" are compared by votes in the 2016 elections. States are colored differently, depending on who won the most votes in the elections.

To change the coloring condition, go to:

*Settings* ⇒ *Color based on* ⇒ *Lowest Value*.


## Drilling Up and Down Hierarchy Levels

You can drill up and down your choropleth map areas to dynamically uncover hierarchy levels of your location data.

To enable the drill down option, you need to add more than one data field in the *Location* placeholder to create subordinate levels. Adding counties under the US states as a new hierarchy level, for example, will allow you to see the big picture at state level and also explore finer details at county level.

Hovering over a shape on the map will highlight it, and a tooltip will appear (see below). Click on the *Drill down* option to reveal the map for the next location hierarchy level.  
![Drill down to tooltip shown for a state](images/drill-down-option-choropleth-map.png)

:::note
**Available Maps:** You can drill down into maps only if the map for the subordinate level is available. Find the available maps under *Map* in the *Choropleth Data* section.
:::

## Self-Hosting Map Files

This section is for developers who embed the Reveal SDK in a web application.

At runtime, a choropleth map downloads map metadata, localized map names, and shape files. By default, the browser requests these files from the Infragistics CDN (`dl.infragistics.com`), even when you [host the SDK JavaScript files yourself](../../web/install-client-sdk.md#host-the-javascript-files-yourself). If users can't reach the CDN, or your policies require all assets to come from your own servers, host the map files yourself.

### Requests Made by Default

| Files | Default location | Controlled by |
|---|---|---|
| `MapData.json` (map metadata) | `https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/` | `RevealSdkSettings.shapeFilesUrl` |
| `MapStrings.*.json` (localized map names) | `https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/` | `RevealSdkSettings.shapeFilesUrl` |
| `.shp` and `.dbf` shape files | `dl.infragistics.com/xplatform/shapes/`, over the same protocol (HTTP or HTTPS) as the page | `serverPath` in `MapData.json` |

### Required Files

<!-- Documentation#809: the map file source is the existing Infragistics CDN. The download steps and the script were tested on 2026-12-10 with Reveal SDK 2.3.2 and 1.8.4 (complete set served from the application's own host, CDN blocked, English and Japanese browser languages). Update this section if the SDK changes its default map file URLs or the MapData.json format. Publish this topic before or together with the API reference that links to its self-hosting-map-files anchor. -->

Put the map files in a single folder that your web server serves, for example `assets/maps`:

```
assets/maps/
├── MapData.json
├── MapStrings.en.en.json
├── MapStrings.en.ja.json
├── MapStrings.ja.en.json
├── world_countries_all.dbf
├── world_countries_all.shp
├── usa_states_ak_below.dbf
├── usa_states_ak_below.shp
└── ... (a .shp and .dbf pair for each map)
```

- `MapData.json` lists the available maps. Each map's `fileName` names its `.shp` and `.dbf` pair.
- The `MapStrings` files hold localized map names. Keep all the `MapStrings` files that `MapData.json` lists: the SDK chooses which ones to load from the browser language and from the **Data is written in** setting of each map.
- For each map, the SDK requests only the `.shp` and `.dbf` files. It doesn't request `.shx` files or other shape file components.

### Download the Map Files

The SDK loads its default map files from the Infragistics CDN. To host them yourself, download the same files. `MapData.json` lists all of them:

1. Download `https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/MapData.json`.
2. For each `fileName` in `localizationFiles`, download `https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/<fileName>.json`.
3. For each `fileName` in `shapeFiles`, download `<fileName>.shp` and `<fileName>.dbf` from `https://dl.infragistics.com/xplatform/shapes/`. Include the maps listed under `children`, at every level: the USA maps, for example, are nested. Skip entries that don't have a `fileName`.
4. Put all the files in one folder, and edit `MapData.json` as described in [Where Shape Files Load From](#where-shape-files-load-from). As downloaded, `MapData.json` still loads the shape files from the CDN.

Optionally, save this PowerShell 7 script as a file, for example `Get-MapFiles.ps1`, and run it to download the complete set into `assets/maps`. The script stops at the first download that fails. If it stops with an error, the set is incomplete: fix the cause and run the script again.

```powershell
$ErrorActionPreference = 'Stop'
$mapDataUrl = 'https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/MapData.json'
$dest = 'assets/maps'
New-Item -ItemType Directory -Force $dest | Out-Null
Invoke-WebRequest $mapDataUrl -OutFile "$dest/MapData.json"
$mapData = Get-Content "$dest/MapData.json" -Raw | ConvertFrom-Json
foreach ($name in $mapData.localizationFiles.fileName) {
    Invoke-WebRequest ($mapDataUrl -replace 'MapData\.json$', "$name.json") -OutFile "$dest/$name.json"
}
function Get-ShapeFileName($maps) {
    foreach ($map in $maps) { if ($map.fileName) { $map.fileName }; if ($map.children) { Get-ShapeFileName $map.children } }
}
$shapesUrl = $mapData.serverPath -replace '^http:', 'https:'
foreach ($name in Get-ShapeFileName $mapData.shapeFiles | Sort-Object -Unique) {
    foreach ($ext in 'shp', 'dbf') { Invoke-WebRequest "$shapesUrl$name.$ext" -OutFile "$dest/$name.$ext" }
}
```

:::note

The map files on the CDN aren't tied to a specific SDK release, and they can change without a new SDK release. These steps were tested with Reveal SDK 2.3.2 and 1.8.4. Keep your downloaded copy of the files. When you upgrade the SDK, check that your maps render correctly with that copy instead of automatically replacing it with a new download. If you download the files again, test your maps before you deploy them.

:::

### Configure the Map Files URL

Set `shapeFilesUrl` to the URL of the folder before you load a dashboard. The URL **must end with a slash**: the SDK appends the `MapStrings` file names directly to it.

If you install the SDK from npm, import `RevealSdkSettings` from `reveal-sdk`. If you use the ESM build from a CDN or from your own server, import it from the same `reveal-sdk.esm.js` URL as the other SDK members:

```js
import { RevealSdkSettings } from "reveal-sdk";

RevealSdkSettings.shapeFilesUrl = "https://example.com/assets/maps/";
```

If you use the IIFE build (`reveal-sdk.js`), the SDK members are on the global `Reveal` object:

```js
Reveal.RevealSdkSettings.shapeFilesUrl = "https://example.com/assets/maps/";
```

`RevealSdkSettings.visualizations.maps.shapeFilesUrl` is the same setting. For details, see the [JavaScript API reference](https://help.revealbi.io/api/javascript/latest/classes/RevealSdkSettings.html#shapefilesurl).

:::note Reveal SDK 1.8.x

In Reveal SDK 1.8.x, set the URL with `$.ig.RevealSdkSettings.shapeFilesUrl = "https://example.com/assets/maps/";`.

:::

### Where Shape Files Load From

For each map, the SDK requests `<base>/<fileName>.shp` and `<base>/<fileName>.dbf`, where `<base>` is the first of these values that is set:

1. The map's `serverOverride` in `MapData.json`.
2. `serverPath` in `MapData.json`.
3. `<shapeFilesUrl>/<relativeServerPath>`, where `relativeServerPath` is also set in `MapData.json`.

Check these values in your `MapData.json` before you deploy it. The `MapData.json` that you download from the CDN sets `serverPath` to `http://dl.infragistics.com/xplatform/shapes/` and doesn't contain `relativeServerPath`, so shape files keep loading from the CDN. Change the values for the folder where you put the shape files:

- **The `shapeFilesUrl` folder:** set `serverPath` to `null` and `relativeServerPath` to an empty string. The SDK then requests URLs such as `https://example.com/assets/maps///world_countries_all.shp`.

  ```json
  "serverPath": null,
  "relativeServerPath": "",
  ```

- **A subfolder of the `shapeFilesUrl` folder:** set `serverPath` to `null` and `relativeServerPath` to the subfolder name, for example `"relativeServerPath": "shapes"`. The SDK then requests URLs such as `https://example.com/assets/maps//shapes/world_countries_all.shp`.
- **Any other folder:** set `serverPath` to the absolute URL of the folder, without a trailing slash, for example `"serverPath": "https://example.com/assets/maps"`.

A map that sets `serverOverride` loads its shape files from that URL instead.

:::caution

If `serverPath` is `null` or empty, always set `relativeServerPath`, even to an empty string. If `relativeServerPath` is missing, the SDK requests the shape files from a folder named `null`, for example `https://example.com/assets/maps//null/world_countries_all.shp`, and the maps stay blank.

:::

The SDK changes the protocol of `serverPath` to the protocol of the page: on an HTTPS page, `http:` becomes `https:`, and on an HTTP page, `https:` becomes `http:`. The host in `serverPath` must therefore serve the shape files over the same protocol as your application pages. The SDK doesn't change the protocol of `shapeFilesUrl`.

### Repeated Slashes in Map File URLs

The SDK inserts a slash between `shapeFilesUrl` and `MapData.json`, and between the parts of a shape file URL. Because `shapeFilesUrl` ends with a slash, these URLs contain repeated slashes, for example `https://example.com/assets/maps//MapData.json`. Web servers that resolve URL paths to folders, such as the ASP.NET Core static file middleware, serve these URLs. A host that treats each URL path as an exact file name returns 404 instead. On such a host, add a rule that merges repeated slashes. An absolute `serverPath` removes repeated slashes from shape file URLs, but not from the `MapData.json` URL.

### Hosting Requirements

- Serve `.shp` and `.dbf` files, for example as `application/octet-stream`. Some web servers, such as IIS and the ASP.NET Core static file middleware, don't serve unknown file types by default.
- If your application uses a Content Security Policy, allow the map files' host in `connect-src`.
- If the map files are on a different origin than your pages (a different scheme, host, or port), configure CORS on the map host:
  - The SDK requests `MapData.json` and the `MapStrings` files with a `Cache-Control` header, so the browser first sends a preflight `OPTIONS` request for each of them. Answer the preflight with a 2xx status, an `Access-Control-Allow-Origin` header that names your application's origin, and an `Access-Control-Allow-Headers` header that includes `Cache-Control`.
  - Return the `Access-Control-Allow-Origin` header with every map file response, including the `.shp` and `.dbf` files. The SDK requests the `.shp` and `.dbf` files without custom headers, so the browser doesn't send a preflight for them.
- The SDK adds the headers from `RevealSdkSettings.setAdditionalHeadersProvider`, and credentials if you set `RevealSdkSettings.requestWithCredentialsFlag` to `true`, only to requests whose URL starts with the URL set with `RevealSdkSettings.setBaseUrl` (by default, the origin of your pages). If your map files are under that URL and on a different origin than your pages, for example because your Reveal server hosts them, the `MapData.json` and `MapStrings` requests include those headers and credentials. In that case, also configure the map host as follows:
  - Include the names of the headers that your additional headers provider returns for these URLs in `Access-Control-Allow-Headers`, together with `Cache-Control`.
  - If `requestWithCredentialsFlag` is `true`, return `Access-Control-Allow-Credentials: true` in the preflight response and with every map file response, and set `Access-Control-Allow-Origin` to your application's origin. Browsers reject the wildcard `*` for requests that include credentials.

### Troubleshooting Blank Maps

If a choropleth map stays blank after you host the map files yourself, open the browser developer tools, select **Disable cache** in the **Network** tab, and reload the page. Filter the requests by `MapData`, `MapStrings`, `.shp`, and `.dbf`, and check that every request goes to your host and returns status 200:

- A request such as `.../mapsMapStrings.en.en.json` means `shapeFilesUrl` is missing its trailing slash.
- Shape file requests to `dl.infragistics.com` mean `serverPath` in `MapData.json` still points to the CDN.
- Shape file requests to a URL that contains `/null/` suggest that `serverPath` is `null` or empty and `relativeServerPath` is missing from `MapData.json`. Check those values first.
- Shape file requests that fail over HTTP or HTTPS mean the host in `serverPath` doesn't serve the shape files over the protocol of the page.
- A 404 response for a URL that contains `//` can mean that your host doesn't accept repeated slashes. To check, request the same URL with single slashes. If that request succeeds, the host doesn't accept repeated slashes.
- A console error that says a request was blocked by CORS policy means the map host doesn't answer the preflight request or doesn't return the required CORS headers. The error message names the header that is missing or not allowed. Browsers can cache preflight results for as long as the `Access-Control-Max-Age` header allows, so after you change the CORS configuration, test in a new private browser window or wait for the cached result to expire.

The SDK doesn't log its own error when a map file fails to load; the only sign in the console is the browser's error. To confirm that nothing depends on the CDN, block `dl.infragistics.com` in the **Network request blocking** panel of the developer tools, keep **Disable cache** selected, and load a dashboard that contains a choropleth map.
