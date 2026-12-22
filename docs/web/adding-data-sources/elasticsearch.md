---
pagination_next: web/authentication
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Elasticsearch Data Source

## Introduction

Elasticsearch is a distributed, RESTful search and analytics engine capable of addressing a growing number of use cases. As the heart of the Elastic Stack, it centrally stores your data for lightning fast search, fine‑tuned relevancy, and powerful analytics that scale with ease. Elasticsearch SQL enables you to execute SQL queries over Elasticsearch indices, making it easier to work with your data using familiar SQL syntax. This topic explains how to connect to Elasticsearch data sources in your Reveal application to visualize and analyze your data.

## Server Configuration

### Installation

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

For ASP.NET applications, you need to install a separate NuGet package to enable Elasticsearch support:

```bash
dotnet add package Reveal.Sdk.Data.Elasticsearch
```

Then register the Elasticsearch provider in `Program.cs`: add `using Reveal.Sdk.Data;`, and change the `AddReveal()` call that you added in [Installing the Server SDK](../install-server-sdk.md) to the following:

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.Data;

builder.Services.AddControllers().AddReveal( builder =>
{
    builder.DataSources.RegisterElasticsearch();
});
```

  </TabItem>
  <TabItem value="node" label="Node.js">

For Node.js applications, the Elasticsearch data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

For Node.js applications, the Elasticsearch data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
  <TabItem value="java" label="Java">

For Java applications, the Elasticsearch data source is included in the main Reveal SDK package starting with Java SDK 2.0.0. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
</Tabs>

### Connection Configuration

All connection properties for Elasticsearch are configured on the server side through a data source provider implementation.

The following examples configure two alternative data source items. The provider identifies each one by the ID that the client assigns to it (see [Creating Data Source Items](#creating-data-source-items)):

- `elasticsearchDataSourceItemId` reads the documents of an index.
- `elasticsearchDataSourceItemCustomQueryId` runs a custom Elasticsearch SQL query instead of reading an index.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
using Reveal.Sdk;
using Reveal.Sdk.Data;
using Reveal.Sdk.Data.Elasticsearch;

// Create a data source provider
public class DataSourceProvider : IRVDataSourceProvider
{
    public async Task<RVDataSourceItem> ChangeDataSourceItemAsync(IRVUserContext userContext, string dashboardId, RVDataSourceItem dataSourceItem)
    {
        // Required: Update the underlying data source
        await ChangeDataSourceAsync(userContext, dataSourceItem.DataSource);

        if (dataSourceItem is RVElasticsearchDataSourceItem elasticsearchDataSourceItem)
        {
            // Configure using a specific index
            if (dataSourceItem.Id == "elasticsearchDataSourceItemId")
            {
                elasticsearchDataSourceItem.Index = "kibana_sample_data_ecommerce";
            }

            // Or configure using a custom SQL query
            if (dataSourceItem.Id == "elasticsearchDataSourceItemCustomQueryId")
            {
                elasticsearchDataSourceItem.CustomQuery = "SELECT * FROM \"kibana_sample_data_ecommerce\" WHERE \"customer_first_name\" = 'Eddie'";
            }

            // Configure field multi-value handling
            elasticsearchDataSourceItem.FieldMultiValueLeniency = true;
        }

        return dataSourceItem;
    }

    public Task<RVDashboardDataSource> ChangeDataSourceAsync(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        if (dataSource is RVElasticsearchDataSource elasticsearchDataSource)
        {
            // Configure connection properties
            elasticsearchDataSource.Nodes = new List<string> { "http://localhost:9200" };
            
            // Optional: Configure SSL/TLS certificate fingerprint
            elasticsearchDataSource.CertificateFingerprint = "your_certificate_fingerprint";
            
            // Optional: Configure field multi-value handling at data source level
            elasticsearchDataSource.FieldMultiValueLeniency = true;
        }

        return Task.FromResult(dataSource);
    }
}
```

  </TabItem>
  <TabItem value="node" label="Node.js">

```javascript
// Create data source providers
const dataSourceItemProvider = async (userContext, dataSourceItem) => {
    // Required: Update the underlying data source
    await dataSourceProvider(userContext, dataSourceItem.dataSource);
    
    if (dataSourceItem instanceof reveal.RVElasticsearchDataSourceItem) {        
        // Configure using a specific index
        if (dataSourceItem.id === "elasticsearchDataSourceItemId") {
            dataSourceItem.index = "kibana_sample_data_ecommerce";
        }

        // Or configure using a custom SQL query
        if (dataSourceItem.id === "elasticsearchDataSourceItemCustomQueryId") {
            dataSourceItem.customQuery = "SELECT * FROM \"kibana_sample_data_ecommerce\" WHERE \"customer_first_name\" = 'Eddie'";
        }

        // Configure field multi-value handling
        dataSourceItem.fieldMultiValueLeniency = true;
    }
    
    return dataSourceItem;
}

const dataSourceProvider = async (userContext, dataSource) => {
    if (dataSource instanceof reveal.RVElasticsearchDataSource) {
        // Configure connection properties
        dataSource.nodes = ["http://localhost:9200"];
        
        // Optional: Configure SSL/TLS certificate fingerprint
        dataSource.certificateFingerprint = "your_certificate_fingerprint";
        
        // Optional: Configure field multi-value handling at data source level
        dataSource.fieldMultiValueLeniency = true;
    }
    
    return dataSource;
}

```

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

```typescript
// Create data source providers
const dataSourceItemProvider = async (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => {
    // Required: Update the underlying data source
    await dataSourceProvider(userContext, dataSourceItem.dataSource);

    if (dataSourceItem instanceof RVElasticsearchDataSourceItem) {        
        // Configure using a specific index
        if (dataSourceItem.id === "elasticsearchDataSourceItemId") {
            dataSourceItem.index = "kibana_sample_data_ecommerce";
        }

        // Or configure using a custom SQL query
        if (dataSourceItem.id === "elasticsearchDataSourceItemCustomQueryId") {
            dataSourceItem.customQuery = "SELECT * FROM \"kibana_sample_data_ecommerce\" WHERE \"customer_first_name\" = 'Eddie'";
        }

        // Configure field multi-value handling
        dataSourceItem.fieldMultiValueLeniency = true;
    }
    
    return dataSourceItem;
}

const dataSourceProvider = async (userContext: IRVUserContext | null, dataSource: RVDashboardDataSource) => {
    if (dataSource instanceof RVElasticsearchDataSource) {
        // Configure connection properties
        dataSource.nodes = ["http://localhost:9200"];
        
        // Optional: Configure SSL/TLS certificate fingerprint
        dataSource.certificateFingerprint = "your_certificate_fingerprint";
        
        // Optional: Configure field multi-value handling at data source level
        dataSource.fieldMultiValueLeniency = true;
    }
    
    return dataSource;
}
```

  </TabItem>
  <TabItem value="java" label="Java">

```java
// Create a data source provider
public class DataSourceProvider implements IRVDataSourceProvider {

    @Override
    public RVDataSourceItem changeDataSourceItem(IRVUserContext userContext, String dashboardId, RVDataSourceItem dataSourceItem) {
        // Required: Update the underlying data source
        changeDataSource(userContext, dataSourceItem.getDataSource());

        if (dataSourceItem instanceof RVElasticsearchDataSourceItem elasticsearchDataSourceItem) {
            // Configure using a specific index
            if ("elasticsearchDataSourceItemId".equals(dataSourceItem.getId())) {
                elasticsearchDataSourceItem.setIndex("kibana_sample_data_ecommerce");
            }

            // Or configure using a custom SQL query
            if ("elasticsearchDataSourceItemCustomQueryId".equals(dataSourceItem.getId())) {
                elasticsearchDataSourceItem.setCustomQuery("SELECT * FROM \"kibana_sample_data_ecommerce\" WHERE \"customer_first_name\" = 'Eddie'");
            }

            // Configure field multi-value handling
            elasticsearchDataSourceItem.setFieldMultiValueLeniency(true);
        }

        return dataSourceItem;
    }

    @Override
    public RVDashboardDataSource changeDataSource(IRVUserContext userContext, RVDashboardDataSource dataSource) {
        if (dataSource instanceof RVElasticsearchDataSource elasticsearchDataSource) {
            // Configure connection properties
            elasticsearchDataSource.setNodes(List.of("http://localhost:9200"));

            // Optional: Configure SSL/TLS certificate fingerprint
            elasticsearchDataSource.setCertificateFingerprint("your_certificate_fingerprint");

            // Optional: Configure field multi-value handling at data source level
            elasticsearchDataSource.setFieldMultiValueLeniency(true);
        }

        return dataSource;
    }
}
```

  </TabItem>
</Tabs>

:::danger Important
Any changes made to the data source in the data source method (`ChangeDataSourceAsync` in ASP.NET, `dataSourceProvider` in Node.js, `changeDataSource` in Java) are not carried over into the data source item method (`ChangeDataSourceItemAsync` in ASP.NET, `dataSourceItemProvider` in Node.js, `changeDataSourceItem` in Java). You **must** update the data source properties in both methods. We recommend calling the data source method within the data source item method, passing the data source item's underlying data source as the parameter, as shown in the examples above.
:::

### Authentication

Authentication for Elasticsearch is handled on the server side using username and password credentials. For detailed information on authentication options, see the [Authentication](../authentication.md#usernamepassword-authentication) topic.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
using Reveal.Sdk;
using Reveal.Sdk.Data;
using Reveal.Sdk.Data.Elasticsearch;

public class AuthenticationProvider: IRVAuthenticationProvider
{
    public Task<IRVDataSourceCredential> ResolveCredentialsAsync(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        IRVDataSourceCredential userCredential = null;
        
        if (dataSource is RVElasticsearchDataSource)
        {
            userCredential = new RVUsernamePasswordDataSourceCredential("elastic", "your_password");
        }
        
        return Task.FromResult<IRVDataSourceCredential>(userCredential);
    }
}
```

  </TabItem>
  <TabItem value="node" label="Node.js">

```javascript
const authenticationProvider = async (userContext, dataSource) => {
    if (dataSource instanceof reveal.RVElasticsearchDataSource) {
        return new reveal.RVUsernamePasswordDataSourceCredential("elastic", "your_password");
    }
    return null;
}
```

  </TabItem>
    <TabItem value="node-ts" label="Node.js - TS">

```ts
const authenticationProvider = async (userContext:IRVUserContext | null, dataSource: RVDashboardDataSource) => {
    if (dataSource instanceof RVElasticsearchDataSource) {
        return new RVUsernamePasswordDataSourceCredential("elastic", "your_password");
    }
    return null;
}
```

  </TabItem>
  <TabItem value="java" label="Java">

```java
public class AuthenticationProvider implements IRVAuthenticationProvider {
    @Override
    public IRVDataSourceCredential resolveCredentials(IRVUserContext userContext, RVDashboardDataSource dataSource) {
        if (dataSource instanceof RVElasticsearchDataSource) {
            return new RVUsernamePasswordDataSourceCredential("elastic", "your_password");
        }
        return null;
    }
}
```

  </TabItem>
</Tabs>

### Registering the Providers

Register the data source provider and the authentication provider. The Reveal server calls them only after they are registered.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

In `Program.cs`, add these lines to the `AddReveal` callback from [Installation](#installation), after `RegisterElasticsearch()`. Don't add a second `AddReveal` call.

```csharp title="Program.cs"
// Inside the AddReveal callback, after builder.DataSources.RegisterElasticsearch();
builder.AddDataSourceProvider<DataSourceProvider>();
builder.AddAuthenticationProvider<AuthenticationProvider>();
```

  </TabItem>
  <TabItem value="node" label="Node.js">

In `main.js`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](../install-server-sdk.md) with the following code, placed after the provider functions. Don't mount a second Reveal middleware on the same path.

```js title="main.js"
const revealOptions = {
    authenticationProvider: authenticationProvider,
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

In `main.ts`, import `reveal` and the types that the examples on this page use, in place of `require('reveal-sdk-node')` from [Installing the Server SDK](../install-server-sdk.md). Then replace the `app.use('/', reveal());` line with the following code, placed after the provider functions. Don't mount a second Reveal middleware on the same path.

:::note

`reveal-sdk-node` is a CommonJS package, so this code requires a project that compiles to CommonJS. Don't set `"type": "module"` in `package.json`. In `tsconfig.json`, set `"module": "commonjs"`, `"esModuleInterop": true` and `"verbatimModuleSyntax": false`. The file that `npx tsc --init` creates turns `verbatimModuleSyntax` on.

:::

```ts title="main.ts"
import reveal, {
    IRVUserContext,
    RevealOptions,
    RVDashboardDataSource,
    RVDataSourceItem,
    RVElasticsearchDataSource,
    RVElasticsearchDataSourceItem,
    RVUsernamePasswordDataSourceCredential
} from 'reveal-sdk-node';

// ...the provider functions from the previous steps...

const revealOptions: RevealOptions = {
    authenticationProvider: authenticationProvider,
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>
  <TabItem value="java" label="Java">

In Java, register the providers with `RevealServerBuilder`. Pass the server that `RevealServerBuilder` builds to `RevealEngineServlet`, as shown in [Installing the Server SDK](../install-server-sdk.md).

```java
new RevealServerBuilder()
    .setDataSourceProvider(new DataSourceProvider())
    .setAuthenticationProvider(new AuthenticationProvider())
    .build();
```

  </TabItem>
</Tabs>

## Client-Side Implementation

On the client side, you only need to specify basic properties like ID, title, and subtitle for the data source. The actual connection configuration happens on the server.

### Creating Data Sources

**Step 1** - Add an event handler for the `RevealView.onDataSourcesRequested` event.

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {
    // Add data source here
    callback(new RevealDataSources([], [], false));
};
```

**Step 2** - In the `RevealView.onDataSourcesRequested` event handler, create a new instance of the `RVElasticsearchDataSource` object. Set the `title` and `subtitle` properties. After you have created the `RVElasticsearchDataSource` object, add it to the data sources collection.

```js
revealView.onDataSourcesRequested = (callback) => {
    const elasticsearchDS = new RVElasticsearchDataSource();
    elasticsearchDS.title = "My Elasticsearch Data Source";
    elasticsearchDS.subtitle = "Elasticsearch";

    callback(new RevealDataSources([elasticsearchDS], [], false));
};
```

When the application runs, create a new Visualization and you will see the newly created Elasticsearch data source listed in the "Select a Data Source" dialog.

### Creating Data Source Items

Data source items represent specific datasets within your Elasticsearch data source that users can select for visualization. On the client side, you only need to specify ID, title, and subtitle.

The `id` of each data source item must match the ID that the server-side data source provider checks. The following example creates one item for each alternative shown in [Connection Configuration](#connection-configuration): `elasticsearchDataSourceItemId` reads the `kibana_sample_data_ecommerce` index, and `elasticsearchDataSourceItemCustomQueryId` runs the custom SQL query. Create only the items your application needs.

```js
revealView.onDataSourcesRequested = (callback) => {
    // Create the data source
    const elasticsearchDS = new RVElasticsearchDataSource();
    elasticsearchDS.title = "My Elasticsearch Data Source";
    elasticsearchDS.subtitle = "Elasticsearch";
    
    // Create a data source item that reads an index
    const elasticsearchDSI = new RVElasticsearchDataSourceItem(elasticsearchDS);
    elasticsearchDSI.id = "elasticsearchDataSourceItemId";
    elasticsearchDSI.title = "My Elasticsearch Data Source Item";
    elasticsearchDSI.subtitle = "Elasticsearch";

    // Create a data source item that runs a custom SQL query
    const customQueryDSI = new RVElasticsearchDataSourceItem(elasticsearchDS);
    customQueryDSI.id = "elasticsearchDataSourceItemCustomQueryId";
    customQueryDSI.title = "My Elasticsearch Custom Query";
    customQueryDSI.subtitle = "Elasticsearch";

    callback(new RevealDataSources([elasticsearchDS], [elasticsearchDSI, customQueryDSI], false));
};
```

When the application runs, create a new Visualization and you will see the newly created Elasticsearch data source items listed in the "Select a Data Source" dialog.

## Additional Resources

- [Elasticsearch Documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Elasticsearch SQL Documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/xpack-sql.html)

## API Reference

<Tabs groupId="code" queryString>
<TabItem value="aspnet" label="ASP.NET" default>

* [RVElasticsearchDataSource](https://help.revealbi.io/api/aspnet/latest/Reveal.Sdk.Data.Elasticsearch.RVElasticsearchDataSource.html) - Represents an Elasticsearch data source
* [RVElasticsearchDataSourceItem](https://help.revealbi.io/api/aspnet/latest/Reveal.Sdk.Data.Elasticsearch.RVElasticsearchDataSourceItem.html) - Represents an Elasticsearch data source item

</TabItem>
<TabItem value="node" label="Node.js">

* [RVElasticsearchDataSource](https://help.revealbi.io/api/javascript/latest/classes/rvelasticsearchdatasource.html) - Represents an Elasticsearch data source
* [RVElasticsearchDataSourceItem](https://help.revealbi.io/api/javascript/latest/classes/rvelasticsearchdatasourceitem.html) - Represents an Elasticsearch data source item

</TabItem>
<TabItem value="java" label="Java">

* [RVElasticsearchDataSource](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVElasticsearchDataSource.html) - Represents an Elasticsearch data source
* [RVElasticsearchDataSourceItem](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVElasticsearchDataSourceItem.html) - Represents an Elasticsearch data source item

</TabItem>
</Tabs>
