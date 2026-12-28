import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# カスタム クエリ

カスタム クエリは、特定の要件に従ってデータベース内のデータを取得または操作するために特別に作成された命令です。
データベース管理システムの事前定義クエリとは異なり、カスタム クエリは、独自のまたは複雑なデータの取得と操作のニーズを満たすように調整されています。

サポート マトリックス:

| データ ソース | カスタム クエリ | パラメーター化カスタム クエリ |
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

`CustomQuery` に値を直接埋め込むのではなく、`CustomQueryParameters` を使用してください。クエリ文字列には `@salesPersonId` のような名前付きプレースホルダーを追加し、一致する値は別に渡します。

データ ソースの対応状況については、上記のサポート マトリックスを参照してください。MariaDB のパラメーター化されたカスタム クエリは、Java SDK ではサポートされていません。

:::

**手順 1** - クライアント上のデータ ソース項目を定義します。

`RevealView.onDataSourcesRequested` イベントのイベント ハンドラーを追加します。この手順では、カスタム クエリでオーバーライドするデータ ソースを作成します。
この例では、`RVSqlServerDataSource` を使用して SQL Server に接続しています。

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

**手順 2** - サーバー上のデータ ソース項目をオーバーライドします。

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

`customQueryParameters` には、クエリ内のプレースホルダーをキーとするプレーン オブジェクトを設定します。`Map` は使用しないでください。`Map` のエントリは無視されるため、クエリにパラメーターが渡されません。

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

:::note

`reveal-sdk-node` は CommonJS パッケージのため、このコードには CommonJS にコンパイルするプロジェクトが必要です。`package.json` に `"type": "module"` を設定しないでください。`tsconfig.json` では、`"module": "commonjs"`、`"esModuleInterop": true`、`"verbatimModuleSyntax": false` を設定します。`npx tsc --init` で作成されるファイルでは、`verbatimModuleSyntax` が有効になっています。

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

`customQueryParameters` には、クエリ内のプレースホルダーをキーとするプレーン オブジェクトを設定します。`Map` は使用しないでください。`Map` のエントリは無視されるため、クエリにパラメーターが渡されません。

  </TabItem>

</Tabs>

## 例 - クライアントが提供する値を使用したパラメーター化カスタム クエリの作成

1 - クライアント上のデータ ソース項目を定義します。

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

ベース URL には、サーバーのアドレスを設定します。「[Server SDK のインストール](install-server-sdk.md#nodejs)」の手順で Node.js サーバーを作成した場合は、`http://localhost:8080/` を使用します。

2 - クライアントでは、`RevealSdkSettings.setAdditionalHeadersProvider()` メソッドを使用して、サーバーに送信する追加ヘッダーを設定します。この例では、`x-sales-person-id` という名前のヘッダーを使用しています。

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

3 - サーバー上のヘッダーを処理するための `IRVUserContextProvider` を定義します。ヘッダーを抽出し、適切なプロパティをユーザー コンテキストに追加する必要があります。Node.js では、ユーザー コンテキスト プロバイダーは関数です。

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

`main.ts` で、「[Server SDK のインストール](install-server-sdk.md)」の `require('reveal-sdk-node')` の代わりに、`reveal` とこの例で使用する型をインポートし、関数を追加します。プロジェクトには、上記の**手順 2** の注記で説明した設定が必要です。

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

クライアントはリクエスト ヘッダーを変更できるため、ユーザーが参照できるデータをヘッダーの値で決定しないでください。アクセス制御には、認証済みユーザーから取得した値を使用するか、[行レベル セキュリティ](row-level-security.md)を使用してください。

:::

4 - データ ソース プロバイダーで、データ ソース項目をオーバーライドしてパラメーター化されたカスタム クエリを定義します。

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

5 - 両方のプロバイダーを Reveal SDK に登録します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

両方のプロバイダーを同じ `AddReveal` 呼び出しで登録します。SQL Server データ ソースは別の NuGet パッケージ `Reveal.Sdk.Data.Microsoft.SqlServer` に含まれており、この呼び出しで合わせて登録します。[サポートされるデータ ソース](datasources.md#サポートされるデータ-ソース)を参照してください。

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

`main.js` で、「[Server SDK のインストール](install-server-sdk.md)」で追加した `app.use('/', reveal());` 行を、プロバイダー関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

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

`main.ts` で、「[Server SDK のインストール](install-server-sdk.md)」で追加した `app.use('/', reveal());` 行を、プロバイダー関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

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

Java で `MySqlDataSourceItem` を使用する場合は、必ずテーブルの完全修飾名を使用してください。そうしないと機能しません。完全修飾テーブル名は、データベース識別子とテーブル識別子で構成されます (例: `database.table`)。クエリにこの構造が反映されていることを確認してください (`SELECT * FROM database.table` など)。

:::

:::info コードの取得

このサンプルのソース コードは [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/main/CustomQueries) にあります。

:::
