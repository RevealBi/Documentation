import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Custom Queries

Custom queries are specially crafted instructions for retrieving or manipulating data in a database according to
specific requirements. Unlike predefined queries in database management systems, custom queries are tailored to meet
unique or complex data retrieval and manipulation needs.

Support matrix:

| Data source | Custom queries | Parameterized custom queries |
| --- | --- | --- |
| [Amazon Athena](adding-data-sources/amazon-athena.md) | Yes | Yes |
| Amazon Redshift | Yes | Yes |
| [ClickHouse](adding-data-sources/clickhouse.md) | Yes | Yes |
| [Databricks](adding-data-sources/databricks.md) | Yes | Yes |
| [DuckDB](adding-data-sources/duckdb.md) | Yes | Yes |
| [Elasticsearch](adding-data-sources/elasticsearch.md) | Yes | Yes |
| [Google BigQuery](adding-data-sources/google-big-query.md) | Yes | Yes |
| [MariaDB](adding-data-sources/mariadb.md) | Yes | Yes |
| Microsoft Azure SQL Database | Yes | Yes |
| Microsoft Azure Synapse Analytics | Yes | Yes |
| [Microsoft SQL Server](adding-data-sources/ms-sql-server.md) | Yes | Yes |
| [MySQL](adding-data-sources/mysql.md) | Yes | Yes |
| [Oracle](adding-data-sources/oracle.md) | Yes | Yes |
| [PostgreSQL](adding-data-sources/postgres.md) | Yes | Yes |
| [Snowflake](adding-data-sources/snowflake.md) | Yes | Yes |
| [SQLite](adding-data-sources/sqlite.md) | Yes | Yes |

:::note

Use `CustomQueryParameters` instead of embedding values directly into `CustomQuery`. Add named placeholders such as `@salesPersonId` to the query text and pass the matching values separately.

See the support matrix above for data source coverage. MariaDB parameterized custom queries are also not supported in the Java SDK.

:::

**Step 1** - Define the data source items on the client

Add an event handler for the `RevealView.onDataSourcesRequested` event. Create in this step the data sources you want to
override with custom queries. In this example, we are using `RVSqlServerDataSource` to connect to our SQL Server.

```js
revealView.onDataSourcesRequested = (callback) => {
    const sqlServerDataSource = new RVSqlServerDataSource();
    sqlServerDataSource.id = "MySqlServerDataSource";
    sqlServerDataSource.title = "My SQL Server";

    const sqlServerDataSourceItem = new RVSqlServerDataSourceItem(sqlServerDataSource);
    sqlServerDataSourceItem.id = "MySqlServerDataSourceItem";
    sqlServerDataSourceItem.title = "John Orders";

    callback(new RevealDataSources([sqlServerDataSource], [sqlServerDataSourceItem], true));
};
```

**Step 2** - Override the data source items on the server

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
if (sqlDataSourceItem.Id == "MySqlServerDataSourceItem")
{
    //get the sales-person-id from the userContext
    var salesPersonId = userContext.Properties["sales-person-id"];

    //parametrize your custom query with the property obtained before
    sqlDataSourceItem.CustomQuery =
        "SELECT * FROM [Sales].[SalesOrderHeader] WHERE [SalesPersonId] = @salesPersonId";
    sqlDataSourceItem.CustomQueryParameters = new Dictionary<string, object>
    {
        ["@salesPersonId"] = salesPersonId
    };
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```js
const dataSourceItemProvider = async (userContext, dataSourceItem) => {
    if (dataSourceItem instanceof reveal.RVSqlServerDataSourceItem && dataSourceItem.id === "MySqlServerDataSourceItem") {
        //get the sales-person-id from the userContext
        const salesPersonId = userContext?.properties.get("sales-person-id");

        //parametrize your custom query with the property obtained before
        dataSourceItem.customQuery =
            "SELECT * FROM [Sales].[SalesOrderHeader] WHERE [SalesPersonId] = @salesPersonId";
        dataSourceItem.customQueryParameters = {
            "@salesPersonId": salesPersonId
        };
    }
    return dataSourceItem;
};
```

Set `customQueryParameters` to a plain object whose keys are the placeholders in the query. Don't use a `Map`: Reveal ignores its entries, so the query doesn't receive its parameters.

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

:::note

`reveal-sdk-node` is a CommonJS package, so this code requires a project that compiles to CommonJS. Don't set `"type": "module"` in `package.json`. In `tsconfig.json`, set `"module": "commonjs"`, `"esModuleInterop": true` and `"verbatimModuleSyntax": false`. The file that `npx tsc --init` creates turns `verbatimModuleSyntax` on.

:::

```ts
import {
    IRVUserContext,
    RVDataSourceItem,
    RVSqlServerDataSourceItem
} from 'reveal-sdk-node';

const dataSourceItemProvider = async (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => {
    if (dataSourceItem instanceof RVSqlServerDataSourceItem && dataSourceItem.id === "MySqlServerDataSourceItem") {
        //get the sales-person-id from the userContext
        const salesPersonId = userContext?.properties.get("sales-person-id");

        //parametrize your custom query with the property obtained before
        dataSourceItem.customQuery =
            "SELECT * FROM [Sales].[SalesOrderHeader] WHERE [SalesPersonId] = @salesPersonId";
        dataSourceItem.customQueryParameters = {
            "@salesPersonId": salesPersonId
        };
    }
    return dataSourceItem;
};
```

Set `customQueryParameters` to a plain object whose keys are the placeholders in the query. Don't use a `Map`: Reveal ignores its entries, so the query doesn't receive its parameters.

  </TabItem>

</Tabs>

## Example - Building a parameterized custom query using client provided values

1 - Define the data source items on the client.

```js
RevealSdkSettings.setBaseUrl("http://localhost:5111/");

const revealView = new RevealView("#revealView");
revealView.startInEditMode = true;

revealView.onDataSourcesRequested = (callback) => {
    const sqlServerDataSource = new RVSqlServerDataSource();
    sqlServerDataSource.id = "MySqlServerDataSource";
    sqlServerDataSource.title = "My SQL Server";

    const sqlServerDataSourceItem = new RVSqlServerDataSourceItem(sqlServerDataSource);
    sqlServerDataSourceItem.id = "MySqlServerDataSourceItem";
    sqlServerDataSourceItem.title = "John Orders";

    callback(new RevealDataSources([sqlServerDataSource], [sqlServerDataSourceItem], true));
};
```

Set the base URL to the address of your server. If you created the Node.js server in [Installing the Server SDK](install-server-sdk.md#nodejs), use `http://localhost:8080/`.

2 - In the client, use the method `RevealSdkSettings.setAdditionalHeadersProvider()` to set the additional headers to send to the server. In this example we are using a header named `x-sales-person-id`.

```js
RevealSdkSettings.setBaseUrl("http://localhost:5111/");
RevealSdkSettings.setAdditionalHeadersProvider(function (url) {
    const headers = {};
    //set the x-sales-person-id header that identifies the sales person
    headers["x-sales-person-id"] = "279";
    return headers;
});

const revealView = new RevealView("#revealView");
revealView.startInEditMode = true;

revealView.onDataSourcesRequested = (callback) => {
    const sqlServerDataSource = new RVSqlServerDataSource();
    sqlServerDataSource.id = "MySqlServerDataSource";
    sqlServerDataSource.title = "My SQL Server";

    const sqlServerDataSourceItem = new RVSqlServerDataSourceItem(sqlServerDataSource);
    sqlServerDataSourceItem.id = "MySqlServerDataSourceItem";
    sqlServerDataSourceItem.title = "John Orders";

    callback(new RevealDataSources([sqlServerDataSource], [sqlServerDataSourceItem], true));
};
```

3 - Define an `IRVUserContextProvider` to handle the headers on the server. You need to extract the headers and add the appropriate property to the user context. In Node.js, the user context provider is a function.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using System.Collections.Generic;
using Microsoft.AspNetCore.Http;
using Reveal.Sdk;

public class UserContextProvider : IRVUserContextProvider
{
    public IRVUserContext GetUserContext(HttpContext httpContext)
    {
        //Reveal can also call this without a request, passing null
        //when using standard auth mechanisms, the userId can be obtained using httpContext.User.Identity.Name.
        var userIdentityName = httpContext?.User.Identity?.Name;
        var userId = userIdentityName ?? "guest";

        //get the sales-person-id header set on the client, as a string
        var salesPersonId = httpContext?.Request.Headers["x-sales-person-id"].ToString() ?? "";
        
        //add the sales-person-id property 
        var props = new Dictionary<string, object> { { "sales-person-id", salesPersonId } };

        return new RVUserContext(userId, props);
    }
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```js title="main.js"
const userContextProvider = (request) => {
    //Reveal can also call this without a request, passing null
    //replace this fixed value with the ID of the user that your server has authenticated
    const userId = "guest";

    //get the sales-person-id header set on the client, as a string
    const salesPersonId = String(request?.headers["x-sales-person-id"] ?? "");

    //add the sales-person-id property
    const props = new Map([["sales-person-id", salesPersonId]]);

    return new reveal.RVUserContext(userId, props);
};
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

In `main.ts`, import `reveal` and the types that this example uses, in place of `require('reveal-sdk-node')` from [Installing the Server SDK](install-server-sdk.md), and add the function. The project needs the settings described in the note in **Step 2** above.

```ts title="main.ts"
import { IncomingMessage } from 'http';
import reveal, {
    IRVUserContext,
    RevealOptions,
    RVDashboardDataSource,
    RVDataSourceItem,
    RVSqlServerDataSource,
    RVSqlServerDataSourceItem,
    RVUserContext
} from 'reveal-sdk-node';

const userContextProvider = (request: IncomingMessage) => {
    //Reveal can also call this without a request, passing null
    //replace this fixed value with the ID of the user that your server has authenticated
    const userId = "guest";

    //get the sales-person-id header set on the client, as a string
    const salesPersonId = String(request?.headers["x-sales-person-id"] ?? "");

    //add the sales-person-id property
    const props = new Map<string, Object>([["sales-person-id", salesPersonId]]);

    return new RVUserContext(userId, props);
};
```

  </TabItem>

</Tabs>

:::caution

A client can change request headers, so a header value must not decide which data a user may see. For access control, take the value from the authenticated user, or use [row-level security](row-level-security.md).

:::

4 - In the data source provider, override the data source item to define your parameterized custom query.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using System.Collections.Generic;
using System.Threading.Tasks;
using Reveal.Sdk;
using Reveal.Sdk.Data;
using Reveal.Sdk.Data.Microsoft.SqlServer;

public class DataSourceProvider : IRVDataSourceProvider
{
    public async Task<RVDataSourceItem> ChangeDataSourceItemAsync(IRVUserContext userContext, string dashboardId,
        RVDataSourceItem dataSourceItem)
    {
        if (dataSourceItem is RVSqlServerDataSourceItem sqlDataSourceItem)
        {
            //update underlying data source
            await ChangeDataSourceAsync(userContext, sqlDataSourceItem.DataSource);

            if (sqlDataSourceItem.Id == "MySqlServerDataSourceItem")
            {
                //get the sales-person-id from the userContext
                var salesPersonId = userContext.Properties["sales-person-id"];

                //parametrize your custom query with the property obtained before
                sqlDataSourceItem.CustomQuery =
                    "SELECT * FROM [Sales].[SalesOrderHeader] WHERE [SalesPersonId] = @salesPersonId";
                sqlDataSourceItem.CustomQueryParameters = new Dictionary<string, object>
                {
                    ["@salesPersonId"] = salesPersonId
                };
            }
        }

        return dataSourceItem;
    }

    public Task<RVDashboardDataSource> ChangeDataSourceAsync(IRVUserContext userContext,
        RVDashboardDataSource dataSource)
    {
        if (dataSource is RVSqlServerDataSource sqlDataSource)
        {
            sqlDataSource.Host = "your-host";
            sqlDataSource.Database = "your-database";
        }

        return Task.FromResult(dataSource);
    }
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```js title="main.js"
const dataSourceItemProvider = async (userContext, dataSourceItem) => {
    if (dataSourceItem instanceof reveal.RVSqlServerDataSourceItem) {
        //update underlying data source
        await dataSourceProvider(userContext, dataSourceItem.dataSource);

        if (dataSourceItem.id === "MySqlServerDataSourceItem") {
            //get the sales-person-id from the userContext
            const salesPersonId = userContext?.properties.get("sales-person-id");

            //parametrize your custom query with the property obtained before
            dataSourceItem.customQuery =
                "SELECT * FROM [Sales].[SalesOrderHeader] WHERE [SalesPersonId] = @salesPersonId";
            dataSourceItem.customQueryParameters = {
                "@salesPersonId": salesPersonId
            };
        }
    }
    return dataSourceItem;
};

const dataSourceProvider = async (userContext, dataSource) => {
    if (dataSource instanceof reveal.RVSqlServerDataSource) {
        dataSource.host = "your-host";
        dataSource.database = "your-database";
    }
    return dataSource;
};
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

```ts title="main.ts"
const dataSourceItemProvider = async (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => {
    if (dataSourceItem instanceof RVSqlServerDataSourceItem) {
        //update underlying data source
        await dataSourceProvider(userContext, dataSourceItem.dataSource);

        if (dataSourceItem.id === "MySqlServerDataSourceItem") {
            //get the sales-person-id from the userContext
            const salesPersonId = userContext?.properties.get("sales-person-id");

            //parametrize your custom query with the property obtained before
            dataSourceItem.customQuery =
                "SELECT * FROM [Sales].[SalesOrderHeader] WHERE [SalesPersonId] = @salesPersonId";
            dataSourceItem.customQueryParameters = {
                "@salesPersonId": salesPersonId
            };
        }
    }
    return dataSourceItem;
};

const dataSourceProvider = async (userContext: IRVUserContext | null, dataSource: RVDashboardDataSource) => {
    if (dataSource instanceof RVSqlServerDataSource) {
        dataSource.host = "your-host";
        dataSource.database = "your-database";
    }
    return dataSource;
};
```

  </TabItem>

</Tabs>

5 - Register both providers with the Reveal SDK.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Register both providers in the same `AddReveal` call. The SQL Server data source is in a separate NuGet package, `Reveal.Sdk.Data.Microsoft.SqlServer`, and is also registered in this call. See [Supported Data Sources](datasources.md#supported-data-sources).

```cs title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.Data;

builder.Services.AddControllers().AddReveal( builder =>
{
    builder.DataSources.RegisterMicrosoftSqlServer();
    builder.AddUserContextProvider<UserContextProvider>();
    builder.AddDataSourceProvider<DataSourceProvider>();
});
```

  </TabItem>

  <TabItem value="node" label="Node.js">

In `main.js`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](install-server-sdk.md) with the following code, placed after the provider functions. Don't mount a second Reveal middleware on the same path.

```js title="main.js"
const revealOptions = {
    userContextProvider: userContextProvider,
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

In `main.ts`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](install-server-sdk.md) with the following code, placed after the provider functions. Don't mount a second Reveal middleware on the same path.

```ts title="main.ts"
const revealOptions: RevealOptions = {
    userContextProvider: userContextProvider,
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

</Tabs>

:::caution

When using a `MySqlDataSourceItem` in Java, make sure to use the fully qualified name for tables; otherwise, it won't work. A fully qualified table name comprises a database identifier and a table identifier, for example, `database.table`. Ensure that your queries reflect this structure, such as `SELECT * FROM database.table`.

:::

:::info Get the Code

The source code to this sample can be found
on [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/main/CustomQueries)

:::
