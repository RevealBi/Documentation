---
pagination_next: web/authentication
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Adding a Google Sheet Data Source

:::danger breaking changes

Currently, the Reveal SDK is in the process of decoupling the data sources from the Reveal SDK core package. In order to ensure the project's continued functionality, you might be required to install additional packages into your project. Please see the [Supported Data Sources](web/datasources.md#supported-data-sources) topic for more information.

:::

## Installation

The Reveal SDK downloads the content of a Google Sheet from Google Drive, so the server needs the Google Drive data source. Google Drive authenticates using a `RVBearerTokenDataSourceCredential`. See the [Authentication](../authentication.md#bearer-token-authentication) topic for more information.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

For ASP.NET applications, you need to install a separate NuGet package to enable Google Sheets support:

```bash
dotnet add package Reveal.Sdk.Data.Google.Drive
```

Then register the Google Drive data source in `Program.cs`: add `using Reveal.Sdk.Data;`, and change the `AddReveal()` call that you added in [Installing the Server SDK](../install-server-sdk.md) to the following:

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.Data;

builder.Services.AddControllers().AddReveal( builder =>
{
    builder.DataSources.RegisterGoogleDrive();
});
```

  </TabItem>
  <TabItem value="node" label="Node.js">

For Node.js applications, the Google Drive data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

For Node.js applications, the Google Drive data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
  <TabItem value="java" label="Java">

For Java applications, the Google Drive data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
</Tabs>

## On the Client

**Step 1** - Add an event handler for the `RevealView.onDataSourcesRequested` event.

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {
    //add code here
    callback(new RevealDataSources([], [], false));
};
```

**Step 2** - In the `RevealView.onDataSourcesRequested` event handler, create a new instance of the [RVGoogleDriveDataSourceItem](https://help.revealbi.io/api/javascript/latest/classes/rvgoogledrivedatasourceitem.html) object. Set the `Identifier` property to the Google Spreadsheet ID.

```js
revealView.onDataSourcesRequested = (callback) => {
    //get file from google drive
    const googleDriveDSI = new RVGoogleDriveDataSourceItem();
    googleDriveDSI.identifier = "file_identifier";

    callback(new RevealDataSources([], [], false));
};
```

The Google Spreadsheet ID, also known as the `Identifier`, is a unique identifier for each spreadsheet you create in Google Sheets. The easiest way to find the `Identifier` is to look at the URL of the spreadsheet. In the URL, the spreadsheet ID is the string of letters and numbers that comes after the “/d/” portion of the URL.

![](images/google-sheets-url-identifier.jpg)

In this example, the `Identifier` is **1Tv8z8ya_qTfaiRSYv0U_z21nubgzE_-ZskuPbP1VDxA**

**Step 3** - Create a new Google Sheet Data Source Item by creating a new instance of the [RVGoogleSheetDataSourceItem](https://help.revealbi.io/api/javascript/latest/classes/rvgooglesheetdatasourceitem.html) object. Set the `Title`, `Subtitle`, and `Sheet` properties that correspond to your values. After you have created the `RVGoogleSheetDataSourceItem` object, add it to the data source items collection.

```js
revealView.onDataSourcesRequested = (callback) => {
    //get file from google drive
    const googleDriveDSI = new RVGoogleDriveDataSourceItem();
    googleDriveDSI.identifier = "file_identifier";

    //indicate the file is a google sheet and set the sheet name
    const googleSheet  = new RVGoogleSheetDataSourceItem(googleDriveDSI);
    googleSheet.title = "My Google Sheet";
    googleSheet.subtitle = "Google Drive";
    googleSheet.sheet = "Sheet1";

    callback(new RevealDataSources([], [googleSheet], false));
};
```

When the application runs, create a new Visualization and you will see the newly created Google Sheet data source item listed in the "Select a Data Source" dialog.

![](images/google-sheets-data-source.jpg)


:::info Get the Code

The source code to this sample can be found on [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/main/DataSources/GoogleSheets-ServiceAccount)

:::