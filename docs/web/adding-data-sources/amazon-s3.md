---
pagination_next: web/authentication
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Adding an Amazon S3 Data Source

:::danger breaking changes

Currently, the Reveal SDK is in the process of decoupling the data sources from the Reveal SDK core package. In order to ensure the project's continued functionality, you might be required to install additional packages into your project. Please see the [Supported Data Sources](web/datasources.md#supported-data-sources) topic for more information.

:::

## Installation

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

For ASP.NET applications, you need to install a separate NuGet package to enable Amazon S3 support:

```bash
dotnet add package Reveal.Sdk.Data.Amazon.S3
```

Then register the Amazon S3 data source in `Program.cs`: add `using Reveal.Sdk.Data;`, and change the `AddReveal()` call that you added in [Installing the Server SDK](../install-server-sdk.md) to the following:

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.Data;

builder.Services.AddControllers().AddReveal( builder =>
{
    builder.DataSources.RegisterAmazonS3();
});
```

  </TabItem>
  <TabItem value="node" label="Node.js">

For Node.js applications, the Amazon S3 data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

For Node.js applications, the Amazon S3 data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
  <TabItem value="java" label="Java">

For Java applications, the Amazon S3 data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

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

**Step 2** - In the `RevealView.onDataSourcesRequested` event handler, create a new instance of the [RVS3DataSource](https://help.revealbi.io/api/javascript/latest/classes/rvs3datasource.html) object. Set the `Title`, `Subtitle`, and `Region` properties. After you have created the `RVS3DataSource` object, add it to the data sources collection.

```js
revealView.onDataSourcesRequested = (callback) => {
    var s3 = new RVS3DataSource();
    s3.title = "My S3 Server";
    s3.subtitle = "Amazon S3";
    s3.region = "region";

    callback(new RevealDataSources([s3], [], false));
};
```

When the application runs, create a new Visualization and you will see the newly created Amazon S3 data source listed in the "Select a Data Source" dialog.

![](images/amazon-s3-data-source.jpg)

:::note

The `RVS3DataSource` loads folders and files based on the authentication provider registered with the Reveal SDK. Amazon S3 authenticates using a `RVAmazonWebServicesCredentials`. See the [Authentication](../authentication.md#amazon-web-services) topic for more information.

:::

:::info Get the Code

The source code to this sample can be found on [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/main/DataSources/Amazon-S3)

:::