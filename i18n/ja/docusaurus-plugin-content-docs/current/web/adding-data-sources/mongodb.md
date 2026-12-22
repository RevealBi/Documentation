---
pagination_next: web/authentication
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# MongoDB データ ソースの追加

:::danger 重大な変更

現在、Reveal SDK は、Reveal SDK core パッケージからデータ ソースを分離する過程にあります。プロジェクトの継続的な機能を確保するために、プロジェクトに追加のパッケージをインストールすることが必要になる場合があります。詳細については、[サポートされるデータ ソース](web/datasources.md#サポートされるデータ-ソース) トピックを参照してください。

:::

## インストール

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

ASP.NET アプリケーションの場合、MongoDB サポートを有効にするには、別の NuGet パッケージをインストールする必要があります。

```bash
dotnet add package Reveal.Sdk.Data.MongoDB
```

次に、`Program.cs` で MongoDB データ ソースを登録します。`using Reveal.Sdk.Data;` を追加し、「[Server SDK のインストール](../install-server-sdk.md)」で追加した `AddReveal()` 呼び出しを次のように変更します。

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.Data;

builder.Services.AddControllers().AddReveal( builder =>
{
    builder.DataSources.RegisterMongoDB();
});
```

  </TabItem>
  <TabItem value="node" label="Node.js">

Node.js アプリケーションの場合、MongoDB データ ソースはメインの Reveal SDK パッケージにすでに含まれています。標準の Reveal SDK セットアップ以外に追加のインストールは必要ありません。

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

Node.js アプリケーションの場合、MongoDB データ ソースはメインの Reveal SDK パッケージにすでに含まれています。標準の Reveal SDK セットアップ以外に追加のインストールは必要ありません。

  </TabItem>
  <TabItem value="java" label="Java">

Java アプリケーションの場合、MongoDB データ ソースは Java SDK 2.0.0 以降のメインの Reveal SDK パッケージに含まれています。標準の Reveal SDK セットアップ以外に追加のインストールは必要ありません。

  </TabItem>
</Tabs>

## クライアント側

**手順 1** - `RevealView.onDataSourcesRequested` イベントのイベント ハンドラーを追加します。

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {
    //add code here
    callback(new RevealDataSources([], [], false));
};
```

**手順 2** - `RevealView.onDataSourcesRequested` イベント ハンドラーで、`RVMongoDBDataSource` オブジェクトの新しいインスタンスを作成します。`Title` プロパティを、MongoDB Server に対応する値に設定します。`RVMongoDBDataSource` オブジェクトを作成したら、それをデータ ソース コレクションに追加します。

```js
revealView.onDataSourcesRequested = (callback) => {
    var mongoDataSource = new RVMongoDBDataSource();
    mongoDataSource.title = "My MongoDB";

    callback(new RevealDataSources([mongoDataSource], [], false));
};
```

アプリケーションが実行されたら、新しい可視化を作成すると、新しく作成された MongoDB データ ソースが [データ ソースの選択] ダイアログに表示されます。

![](images/mongodb-data-source.jpg)

**手順 3** - `RVMongoDBDataSourceItem` オブジェクトの新しいインスタンスを作成して、新しいデータ ソース項目を追加します。データベース コレクションに対応する `id` および `title` プロパティを設定します。`RVMongoDBDataSourceItem` オブジェクトを作成したら、それをデータ ソース項目コレクションに追加します。

```js
revealView.onDataSourcesRequested = (callback) => {
    var mongoDataSource = new RVMongoDBDataSource();
    mongoDataSource.title = "My MongoDB";

    var mongoDsi = new RVMongoDBDataSourceItem(mongoDataSource);
    mongoDsi.id = "MyMongoDBDataSourceItem";
    mongoDsi.title = "My MongoDB Item";

    callback(new RevealDataSources([mongoDataSource], [mongoDsi], false));
};
```

アプリケーションが実行されたら、新しい可視化を作成すると、新しく作成された MongoDB データ ソースが [データ ソースの選択] ダイアログに表示されます。

![](images/mongodb-data-source-item.jpg)

## サーバー側

**手順 1** - クライアントでデータ ソースとデータ ソース項目を作成しますが、接続情報は指定しません。`id`、`title`、および/または `subtitle` のみを入力してください。

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {
    
    var mongoDS = new RVMongoDBDataSource();
    mongoDS.id = "MyMongoDBDataSource";
    mongoDS.title = "My MongoDB";

    var mongoDSI = new RVMongoDBDataSourceItem(mongoDS);
    mongoDSI.id = "MyMongoDBDataSourceItem";
    mongoDSI.title = "My MongoDB Item";

    callback(new RevealDataSources([mongoDS], [mongoDSI], false));
};
```

**手順 2** - データ ソース プロバイダーを作成します。この例では、クライアントで定義された **MongoDB** データベースに接続するための接続情報を提供しています。これを実現するために、使用しているデータ ソース/項目のタイプを決定し、オブジェクトで使用可能なプロパティを設定します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using Reveal.Sdk;
using Reveal.Sdk.Data;
using Reveal.Sdk.Data.MongoDB;

public class DataSourceProvider : IRVDataSourceProvider
{
    public async Task<RVDataSourceItem> ChangeDataSourceItemAsync(IRVUserContext userContext, string dashboardId, RVDataSourceItem dataSourceItem)
    {
        if (dataSourceItem is RVMongoDBDataSourceItem mongoDsi)
        {
            //required: update underlying data source
            await ChangeDataSourceAsync(userContext, mongoDsi.DataSource);

            //only change the table if we have selected our data source item
            if (mongoDsi.Id == "MyMongoDBDataSourceItem")
            {
                //set the collection
                mongoDsi.Collection = "orders";
            }
        }
        return dataSourceItem;
    }

    public Task<RVDashboardDataSource> ChangeDataSourceAsync(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        if (dataSource is RVMongoDBDataSource mongoDatasource)
        {
            mongoDatasource.ConnectionString = "mongodb+srv://cluster.example.com/";
            mongoDatasource.Database = "test";
        }
        return Task.FromResult(dataSource);
    }
}
```

  </TabItem>

<TabItem value="node" label="Node.js">    

```js
const dataSourceItemProvider = async (userContext, dataSourceItem) => {
	if (dataSourceItem instanceof reveal.RVMongoDBDataSourceItem) {

		//required: update underlying data source
		await dataSourceProvider(userContext, dataSourceItem.dataSource);

		//only change the collection if we have selected our data source item
		if (dataSourceItem.id === "MyMongoDBDataSourceItem") {
			dataSourceItem.collection = "orders";
		}		
	}
	return dataSourceItem;
}

const dataSourceProvider = async (userContext, dataSource) => {
	if (dataSource instanceof reveal.RVMongoDBDataSource) {
		dataSource.connectionString = "mongodb+srv://cluster.example.com/";
		dataSource.database = "test";
	}
	return dataSource;
}
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">    

```ts
const dataSourceItemProvider = async (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => {
	if (dataSourceItem instanceof RVMongoDBDataSourceItem) {

		//required: update underlying data source
		await dataSourceProvider(userContext, dataSourceItem.dataSource);

		//only change the collection if we have selected our data source item
		if (dataSourceItem.id === "MyMongoDBDataSourceItem") {
			dataSourceItem.collection = "orders";
		}		
	}
	return dataSourceItem;
}

const dataSourceProvider = async (userContext: IRVUserContext | null, dataSource: RVDashboardDataSource) => {
	if (dataSource instanceof RVMongoDBDataSource) {
		dataSource.connectionString = "mongodb+srv://cluster.example.com/";
		dataSource.database = "test";
	}
	return dataSource;
}
```

  </TabItem>

  <TabItem value="java" label="Java">

Java アプリケーションの場合、MongoDB データ ソースは Java SDK 2.0.0 以降のメインの Reveal SDK パッケージに含まれています。追加のインストールは必要ありません。

```java
public class DataSourceProvider implements IRVDataSourceProvider {

    @Override
    public RVDataSourceItem changeDataSourceItem(IRVUserContext userContext, String dashboardId, RVDataSourceItem dataSourceItem) {
        if (dataSourceItem instanceof RVMongoDBDataSourceItem mongoDsi) {

            //required: update underlying data source
            changeDataSource(userContext, mongoDsi.getDataSource());

            //only change the collection if we have selected our data source item
            if ("MyMongoDBDataSourceItem".equals(mongoDsi.getId())) {
                mongoDsi.setCollection("orders");
            }
        }
        return dataSourceItem;
    }

    @Override
    public RVDashboardDataSource changeDataSource(IRVUserContext userContext, RVDashboardDataSource dataSource) {
        if (dataSource instanceof RVMongoDBDataSource mongoDataSource) {
            mongoDataSource.setConnectionString("mongodb+srv://cluster.example.com/");
            mongoDataSource.setDatabase("test");
        }
        return dataSource;
    }
}
```

  </TabItem>

</Tabs>

**手順 3** - MongoDB デプロイで認証が必要な場合は、次のいずれかの方法で資格情報を指定します。

- [MongoDB 接続文字列の形式](https://www.mongodb.com/docs/manual/reference/connection-string/)を使用して、接続文字列に含めます。
- 認証プロバイダーから `RVUsernamePasswordDataSourceCredential` を返します。ユーザー名、パスワード、および 3 番目の引数として認証データベース (MongoDB ユーザーが定義されているデータベース、たとえば `admin`) を渡します。

接続文字列にすでに資格情報が含まれている場合、認証プロバイダーから返された資格情報は使用されません。資格情報をソース コードにハードコードせず、安全な構成ストアから読み取ってください。詳細については、「[認証](../authentication.md#ユーザー名パスワード認証)」トピックを参照してください。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using Reveal.Sdk;
using Reveal.Sdk.Data;
using Reveal.Sdk.Data.MongoDB;

public class AuthenticationProvider : IRVAuthenticationProvider
{
    public Task<IRVDataSourceCredential> ResolveCredentialsAsync(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        IRVDataSourceCredential userCredential = null;
        if (dataSource is RVMongoDBDataSource)
        {
            //user name, password and authentication database
            userCredential = new RVUsernamePasswordDataSourceCredential("your_username", "your_password", "admin");
        }
        return Task.FromResult(userCredential);
    }
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```js
const authenticationProvider = async (userContext, dataSource) => {
	if (dataSource instanceof reveal.RVMongoDBDataSource) {
		//user name, password and authentication database
		return new reveal.RVUsernamePasswordDataSourceCredential("your_username", "your_password", "admin");
	}
	return null;
}
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

```ts
const authenticationProvider = async (userContext: IRVUserContext | null, dataSource: RVDashboardDataSource) => {
	if (dataSource instanceof RVMongoDBDataSource) {
		//user name, password and authentication database
		return new RVUsernamePasswordDataSourceCredential("your_username", "your_password", "admin");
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
        if (dataSource instanceof RVMongoDBDataSource) {
            //user name, password and authentication database
            return new RVUsernamePasswordDataSourceCredential("your_username", "your_password", "admin");
        }
        return null;
    }
}
```

  </TabItem>
</Tabs>


**手順 4** - データ ソース プロバイダーと認証プロバイダーを登録します。Reveal サーバーは、登録されたプロバイダーのみを呼び出します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

`Program.cs` で、「[インストール](#インストール)」の `AddReveal` コールバック内の `RegisterMongoDB()` の後に、次の行を追加します。2 つ目の `AddReveal` 呼び出しは追加しないでください。

```csharp title="Program.cs"
// Inside the AddReveal callback, after builder.DataSources.RegisterMongoDB();
builder.AddDataSourceProvider<DataSourceProvider>();
builder.AddAuthenticationProvider<AuthenticationProvider>();
```

  </TabItem>
  <TabItem value="node" label="Node.js">

`main.js` で、「[Server SDK のインストール](../install-server-sdk.md)」で追加した `app.use('/', reveal());` 行を、プロバイダー関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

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

`main.ts` で、「[Server SDK のインストール](../install-server-sdk.md)」の `require('reveal-sdk-node')` の代わりに、`reveal` とこのページの例で使用する型をインポートします。次に、`app.use('/', reveal());` 行を、プロバイダー関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

:::note

`reveal-sdk-node` は CommonJS パッケージのため、このコードには CommonJS にコンパイルするプロジェクトが必要です。`package.json` に `"type": "module"` を設定しないでください。`tsconfig.json` では、`"module": "commonjs"`、`"esModuleInterop": true`、`"verbatimModuleSyntax": false` を設定します。`npx tsc --init` で作成されるファイルでは、`verbatimModuleSyntax` が有効になっています。

:::

```ts title="main.ts"
import reveal, {
	IRVUserContext,
	RevealOptions,
	RVDashboardDataSource,
	RVDataSourceItem,
	RVMongoDBDataSource,
	RVMongoDBDataSourceItem,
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

Java では、プロバイダーを `RevealServerBuilder` に登録します。「[Server SDK のインストール](../install-server-sdk.md)」に示すように、`RevealServerBuilder` で構築したサーバーを `RevealEngineServlet` に渡します。

```java
new RevealServerBuilder()
    .setDataSourceProvider(new DataSourceProvider())
    .setAuthenticationProvider(new AuthenticationProvider())
    .build();
```

  </TabItem>
</Tabs>

:::info コードの取得

このサンプルのソース コードは [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/main/DataSources/MongoDB) にあります。

:::

## API リファレンス

<Tabs groupId="code" queryString>
<TabItem value="aspnet" label="ASP.NET" default>

* [RVMongoDBDataSource](https://help.revealbi.io/api/aspnet/latest/Reveal.Sdk.Data.MongoDB.RVMongoDBDataSource.html) - MongoDB データ ソースを表します
* [RVMongoDBDataSourceItem](https://help.revealbi.io/api/aspnet/latest/Reveal.Sdk.Data.MongoDB.RVMongoDBDataSourceItem.html) - MongoDB データ ソース項目を表します

</TabItem>
<TabItem value="node" label="Node.js">

* [RVMongoDBDataSource](https://help.revealbi.io/api/javascript/latest/classes/rvmongodbdatasource.html) - MongoDB データ ソースを表します
* [RVMongoDBDataSourceItem](https://help.revealbi.io/api/javascript/latest/classes/rvmongodbdatasourceitem.html) - MongoDB データ ソース項目を表します

</TabItem>
<TabItem value="java" label="Java">

* [RVMongoDBDataSource](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVMongoDBDataSource.html) - MongoDB データ ソースを表します
* [RVMongoDBDataSourceItem](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVMongoDBDataSourceItem.html) - MongoDB データ ソース項目を表します

</TabItem>
</Tabs>
