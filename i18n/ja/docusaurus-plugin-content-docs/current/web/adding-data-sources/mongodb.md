---
pagination_next: web/authentication
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# MongoDB データ ソースの追加

:::danger 重大な変更

現在、Reveal SDK は、Reveal SDK core パッケージからデータ ソースを分離する過程にあります。プロジェクトの継続的な機能を確保するために、プロジェクトに追加のパッケージをインストールすることが必要になる場合があります。詳細については、[サポートされるデータ ソース](web/datasources.md#サポートされるデータ-ソース) トピックを参照してください。

:::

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
    mongoDsi.id = "MyMongoDatasourceItem";
    mongoDsi.title = "My MongoDB Item";

    callback(new RevealDataSources([mongoDataSource], [mongoDsi], false));
};
```

:::info Java

「[サーバー側](#サーバー側)」に示す Java データ ソース プロバイダーを使用する場合は、項目の `id` を、Java プロバイダーが確認する ID である `MyMongoDBDataSourceItem` に設定します。「[サーバー側](#サーバー側)」の**手順 1** のクライアント コードでは、すでにこの ID を使用しています。

:::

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
public class DataSourceProvider : IRVDataSourceProvider
{
    public Task<RVDataSourceItem> ChangeDataSourceItemAsync(IRVUserContext userContext, string dashboardId, RVDataSourceItem dataSourceItem)
    {
        if (dataSourceItem is RVMongoDBDataSourceItem mongoDsi)
        {
            //required: update underlying data source
            ChangeDataSourceAsync(userContext, mongoDsi.DataSource);

            //only change the table if we have selected our data source item
            if (mongoDsi.Id == "MyMongoDatasourceItem")
            {
                //set the collection
                mongoDsi.collection = "orders";
            }
        }
        return Task.FromResult(dataSourceItem);
    }

    public Task<RVDashboardDataSource> ChangeDataSourceAsync(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        if (dataSource is RVMongoDBDataSource mongoDatasource)
        {
            mongoDatasource.connectionString = "mongodb+srv://cluster0.ta2xrrt.mongodb.net/";
            mongoDatasource.database = "test";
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
		dataSourceProvider(userContext, dataSourceItem.dataSource);

		//only change the collection if we have selected our data source item
		if (dataSourceItem.id === "MyMongoDBDatasourceItem") {
			dataSourceItem.collection = "orders";
		}		
	}
	return dataSourceItem;
}

const dataSourceProvider = async (userContext, dataSource) => {
	if (dataSource instanceof reveal.RVMongoDBDataSource) {
		dataSource.connectionString = "mongodb+srv://cluster0.ta2xrrt.mongodb.net/";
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
		dataSourceProvider(userContext, dataSourceItem.dataSource);

		//only change the collection if we have selected our data source item
		if (dataSourceItem.id === "MyMongoDBDatasourceItem") {
			dataSourceItem.collection = "orders";
		}		
	}
	return dataSourceItem;
}

const dataSourceProvider = async (userContext: IRVUserContext | null, dataSource: RVDashboardDataSource) => {
	if (dataSource instanceof RVMongoDBDataSource) {
		dataSource.connectionString = "mongodb+srv://cluster0.ta2xrrt.mongodb.net/";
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
            mongoDataSource.setConnectionString("mongodb+srv://cluster0.ta2xrrt.mongodb.net/");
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


**手順 4** - Java では、データ ソース プロバイダーと認証プロバイダーを `RevealServerBuilder` に登録します。Reveal サーバーは、登録されたプロバイダーのみを呼び出します。「[Server SDK のインストール](../install-server-sdk.md)」に示すように、`RevealServerBuilder` で構築したサーバーを `RevealEngineServlet` に渡します。

<Tabs groupId="code" queryString>
  <TabItem value="java" label="Java">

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
<TabItem value="java" label="Java">

* [RVMongoDBDataSource](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVMongoDBDataSource.html) - MongoDB データ ソースを表します
* [RVMongoDBDataSourceItem](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVMongoDBDataSourceItem.html) - MongoDB データ ソース項目を表します

</TabItem>
</Tabs>
