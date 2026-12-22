---
pagination_next: web/authentication
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Elasticsearch データ ソース

## 概要

Elasticsearch は、増え続けるユースケースに対応できる、分散型の RESTful 検索および分析エンジンです。Elastic Stack の中核として、データを一元的に保存し、高速な検索、微調整された関連性、簡単にスケールする強力な分析を実現します。Elasticsearch SQL を使用すると、Elasticsearch インデックスに対して SQL クエリを実行でき、使い慣れた SQL 構文を使用してデータを操作しやすくなります。このトピックでは、Reveal アプリケーションで Elasticsearch データ ソースに接続して、データを視覚化および分析する方法について説明します。

## サーバーの構成

### インストール

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

ASP.NET アプリケーションの場合、Elasticsearch サポートを有効にするには、別の NuGet パッケージをインストールする必要があります。

```bash
dotnet add package Reveal.Sdk.Data.Elasticsearch
```

次に、`Program.cs` で Elasticsearch プロバイダーを登録します。`using Reveal.Sdk.Data;` を追加し、「[Server SDK のインストール](../install-server-sdk.md)」で追加した `AddReveal()` 呼び出しを次のように変更します。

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

Node.js アプリケーションの場合、Elasticsearch データ ソースはメインの Reveal SDK パッケージにすでに含まれています。標準の Reveal SDK セットアップ以外に追加のインストールは必要ありません。

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

Node.js アプリケーションの場合、Elasticsearch データ ソースはメインの Reveal SDK パッケージにすでに含まれています。標準の Reveal SDK セットアップ以外に追加のインストールは必要ありません。

  </TabItem>
  <TabItem value="java" label="Java">

Java アプリケーションの場合、Elasticsearch データ ソースは Java SDK 2.0.0 以降のメインの Reveal SDK パッケージに含まれています。標準の Reveal SDK セットアップ以外に追加のインストールは必要ありません。

  </TabItem>
</Tabs>

### 接続の構成

Elasticsearch のすべての接続プロパティは、データ ソース プロバイダーの実装を通じてサーバー側で構成されます。

以下の例では、2 つの代替データ ソース項目を構成します。プロバイダーは、クライアントが割り当てた ID によって各項目を識別します (「[データ ソース項目の作成](#データ-ソース項目の作成)」を参照してください)。

- `elasticsearchDataSourceItemId` は、インデックスのドキュメントを読み取ります。
- `elasticsearchDataSourceItemCustomQueryId` は、インデックスを読み取る代わりにカスタムの Elasticsearch SQL クエリを実行します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
using Reveal.Sdk;
using Reveal.Sdk.Data;
using Reveal.Sdk.Data.Elasticsearch;

// データ ソース プロバイダーを作成する
public class DataSourceProvider : IRVDataSourceProvider
{
    public async Task<RVDataSourceItem> ChangeDataSourceItemAsync(IRVUserContext userContext, string dashboardId, RVDataSourceItem dataSourceItem)
    {
        // 必須: 基になるデータ ソースを更新する
        await ChangeDataSourceAsync(userContext, dataSourceItem.DataSource);

        if (dataSourceItem is RVElasticsearchDataSourceItem elasticsearchDataSourceItem)
        {
            // 特定のインデックスを使用して構成する
            if (dataSourceItem.Id == "elasticsearchDataSourceItemId")
            {
                elasticsearchDataSourceItem.Index = "kibana_sample_data_ecommerce";
            }

            // またはカスタム SQL クエリを使用して構成する
            if (dataSourceItem.Id == "elasticsearchDataSourceItemCustomQueryId")
            {
                elasticsearchDataSourceItem.CustomQuery = "SELECT * FROM \"kibana_sample_data_ecommerce\" WHERE \"customer_first_name\" = 'Eddie'";
            }

            // フィールドの複数値処理を構成する
            elasticsearchDataSourceItem.FieldMultiValueLeniency = true;
        }

        return dataSourceItem;
    }

    public Task<RVDashboardDataSource> ChangeDataSourceAsync(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        if (dataSource is RVElasticsearchDataSource elasticsearchDataSource)
        {
            // 接続プロパティを構成する
            elasticsearchDataSource.Nodes = new List<string> { "http://localhost:9200" };
            
            // オプション: SSL/TLS 証明書フィンガープリントを構成する
            elasticsearchDataSource.CertificateFingerprint = "your_certificate_fingerprint";
            
            // オプション: データ ソース レベルでフィールドの複数値処理を構成する
            elasticsearchDataSource.FieldMultiValueLeniency = true;
        }

        return Task.FromResult(dataSource);
    }
}
```

  </TabItem>
  <TabItem value="node" label="Node.js">

```javascript
// データ ソース プロバイダーを作成する
const dataSourceItemProvider = async (userContext, dataSourceItem) => {
    // 必須: 基になるデータ ソースを更新する
    await dataSourceProvider(userContext, dataSourceItem.dataSource);
    
    if (dataSourceItem instanceof reveal.RVElasticsearchDataSourceItem) {        
        // 特定のインデックスを使用して構成する
        if (dataSourceItem.id === "elasticsearchDataSourceItemId") {
            dataSourceItem.index = "kibana_sample_data_ecommerce";
        }

        // またはカスタム SQL クエリを使用して構成する
        if (dataSourceItem.id === "elasticsearchDataSourceItemCustomQueryId") {
            dataSourceItem.customQuery = "SELECT * FROM \"kibana_sample_data_ecommerce\" WHERE \"customer_first_name\" = 'Eddie'";
        }

        // フィールドの複数値処理を構成する
        dataSourceItem.fieldMultiValueLeniency = true;
    }
    
    return dataSourceItem;
}

const dataSourceProvider = async (userContext, dataSource) => {
    if (dataSource instanceof reveal.RVElasticsearchDataSource) {
        // 接続プロパティを構成する
        dataSource.nodes = ["http://localhost:9200"];
        
        // オプション: SSL/TLS 証明書フィンガープリントを構成する
        dataSource.certificateFingerprint = "your_certificate_fingerprint";
        
        // オプション: データ ソース レベルでフィールドの複数値処理を構成する
        dataSource.fieldMultiValueLeniency = true;
    }
    
    return dataSource;
}

```

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

```typescript
// データ ソース プロバイダーを作成する
const dataSourceItemProvider = async (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => {
    // 必須: 基になるデータ ソースを更新する
    await dataSourceProvider(userContext, dataSourceItem.dataSource);

    if (dataSourceItem instanceof RVElasticsearchDataSourceItem) {        
        // 特定のインデックスを使用して構成する
        if (dataSourceItem.id === "elasticsearchDataSourceItemId") {
            dataSourceItem.index = "kibana_sample_data_ecommerce";
        }

        // またはカスタム SQL クエリを使用して構成する
        if (dataSourceItem.id === "elasticsearchDataSourceItemCustomQueryId") {
            dataSourceItem.customQuery = "SELECT * FROM \"kibana_sample_data_ecommerce\" WHERE \"customer_first_name\" = 'Eddie'";
        }

        // フィールドの複数値処理を構成する
        dataSourceItem.fieldMultiValueLeniency = true;
    }
    
    return dataSourceItem;
}

const dataSourceProvider = async (userContext: IRVUserContext | null, dataSource: RVDashboardDataSource) => {
    if (dataSource instanceof RVElasticsearchDataSource) {
        // 接続プロパティを構成する
        dataSource.nodes = ["http://localhost:9200"];
        
        // オプション: SSL/TLS 証明書フィンガープリントを構成する
        dataSource.certificateFingerprint = "your_certificate_fingerprint";
        
        // オプション: データ ソース レベルでフィールドの複数値処理を構成する
        dataSource.fieldMultiValueLeniency = true;
    }
    
    return dataSource;
}
```

  </TabItem>
  <TabItem value="java" label="Java">

```java
// データ ソース プロバイダーを作成する
public class DataSourceProvider implements IRVDataSourceProvider {

    @Override
    public RVDataSourceItem changeDataSourceItem(IRVUserContext userContext, String dashboardId, RVDataSourceItem dataSourceItem) {
        // 必須: 基になるデータ ソースを更新する
        changeDataSource(userContext, dataSourceItem.getDataSource());

        if (dataSourceItem instanceof RVElasticsearchDataSourceItem elasticsearchDataSourceItem) {
            // 特定のインデックスを使用して構成する
            if ("elasticsearchDataSourceItemId".equals(dataSourceItem.getId())) {
                elasticsearchDataSourceItem.setIndex("kibana_sample_data_ecommerce");
            }

            // またはカスタム SQL クエリを使用して構成する
            if ("elasticsearchDataSourceItemCustomQueryId".equals(dataSourceItem.getId())) {
                elasticsearchDataSourceItem.setCustomQuery("SELECT * FROM \"kibana_sample_data_ecommerce\" WHERE \"customer_first_name\" = 'Eddie'");
            }

            // フィールドの複数値処理を構成する
            elasticsearchDataSourceItem.setFieldMultiValueLeniency(true);
        }

        return dataSourceItem;
    }

    @Override
    public RVDashboardDataSource changeDataSource(IRVUserContext userContext, RVDashboardDataSource dataSource) {
        if (dataSource instanceof RVElasticsearchDataSource elasticsearchDataSource) {
            // 接続プロパティを構成する
            elasticsearchDataSource.setNodes(List.of("http://localhost:9200"));

            // オプション: SSL/TLS 証明書フィンガープリントを構成する
            elasticsearchDataSource.setCertificateFingerprint("your_certificate_fingerprint");

            // オプション: データ ソース レベルでフィールドの複数値処理を構成する
            elasticsearchDataSource.setFieldMultiValueLeniency(true);
        }

        return dataSource;
    }
}
```

  </TabItem>
</Tabs>

:::danger 重要
データ ソース メソッド (ASP.NET では `ChangeDataSourceAsync`、Node.js では `dataSourceProvider`、Java では `changeDataSource`) でデータ ソースに加えられた変更は、データ ソース項目メソッド (ASP.NET では `ChangeDataSourceItemAsync`、Node.js では `dataSourceItemProvider`、Java では `changeDataSourceItem`) に引き継がれません。両方のメソッドでデータ ソース プロパティを更新する**必要があります**。上記の例に示すように、データ ソース項目メソッド内でデータ ソース メソッドを呼び出し、データ ソース項目の基になるデータ ソースをパラメーターとして渡すことをお勧めします。
:::

### 認証

Elasticsearch の認証は、ユーザー名とパスワードの資格情報を使用してサーバー側で処理されます。認証オプションの詳細については、「[認証](../authentication.md#ユーザー名パスワード認証)」トピックを参照してください。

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

### プロバイダーの登録

データ ソース プロバイダーと認証プロバイダーを登録します。Reveal サーバーは、登録されたプロバイダーのみを呼び出します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

`Program.cs` で、「[インストール](#インストール)」の `AddReveal` コールバック内の `RegisterElasticsearch()` の後に、次の行を追加します。2 つ目の `AddReveal` 呼び出しは追加しないでください。

```csharp title="Program.cs"
// Inside the AddReveal callback, after builder.DataSources.RegisterElasticsearch();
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

Java では、プロバイダーを `RevealServerBuilder` に登録します。「[Server SDK のインストール](../install-server-sdk.md)」に示すように、`RevealServerBuilder` で構築したサーバーを `RevealEngineServlet` に渡します。

```java
new RevealServerBuilder()
    .setDataSourceProvider(new DataSourceProvider())
    .setAuthenticationProvider(new AuthenticationProvider())
    .build();
```

  </TabItem>
</Tabs>

## クライアント側の実装

クライアント側では、データ ソースの ID、タイトル、サブタイトルなどの基本プロパティを指定するだけです。実際の接続構成はサーバー上で行われます。

### データ ソースの作成

**手順 1** - `RevealView.onDataSourcesRequested` イベントのイベント ハンドラーを追加します。

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {
    // ここにデータ ソースを追加する
    callback(new RevealDataSources([], [], false));
};
```

**手順 2** - `RevealView.onDataSourcesRequested` イベント ハンドラーで、`RVElasticsearchDataSource` オブジェクトの新しいインスタンスを作成します。`title` プロパティと `subtitle` プロパティを設定します。`RVElasticsearchDataSource` オブジェクトを作成したら、それをデータ ソース コレクションに追加します。

```js
revealView.onDataSourcesRequested = (callback) => {
    const elasticsearchDS = new RVElasticsearchDataSource();
    elasticsearchDS.title = "My Elasticsearch Data Source";
    elasticsearchDS.subtitle = "Elasticsearch";

    callback(new RevealDataSources([elasticsearchDS], [], false));
};
```

アプリケーションが実行されたら、新しい表示形式を作成すると、新しく作成された Elasticsearch データ ソースが [データ ソースの選択] ダイアログに表示されます。

### データ ソース項目の作成

データ ソース項目は、ユーザーが表示形式のために選択できる Elasticsearch データ ソース内の特定のデータセットを表します。クライアント側では、ID、タイトル、サブタイトルを指定するだけです。

各データ ソース項目の `id` は、サーバー側のデータ ソース プロバイダーが確認する ID と一致する必要があります。以下の例では、「[接続の構成](#接続の構成)」に示した代替ごとに項目を 1 つずつ作成します。`elasticsearchDataSourceItemId` は `kibana_sample_data_ecommerce` インデックスを読み取り、`elasticsearchDataSourceItemCustomQueryId` はカスタム SQL クエリを実行します。アプリケーションに必要な項目のみを作成してください。

```js
revealView.onDataSourcesRequested = (callback) => {
    // データ ソースを作成する
    const elasticsearchDS = new RVElasticsearchDataSource();
    elasticsearchDS.title = "My Elasticsearch Data Source";
    elasticsearchDS.subtitle = "Elasticsearch";
    
    // インデックスを読み取るデータ ソース アイテムを作成する
    const elasticsearchDSI = new RVElasticsearchDataSourceItem(elasticsearchDS);
    elasticsearchDSI.id = "elasticsearchDataSourceItemId";
    elasticsearchDSI.title = "My Elasticsearch Data Source Item";
    elasticsearchDSI.subtitle = "Elasticsearch";

    // カスタム SQL クエリを実行するデータ ソース アイテムを作成する
    const customQueryDSI = new RVElasticsearchDataSourceItem(elasticsearchDS);
    customQueryDSI.id = "elasticsearchDataSourceItemCustomQueryId";
    customQueryDSI.title = "My Elasticsearch Custom Query";
    customQueryDSI.subtitle = "Elasticsearch";

    callback(new RevealDataSources([elasticsearchDS], [elasticsearchDSI, customQueryDSI], false));
};
```

アプリケーションが実行されたら、新しい表示形式を作成すると、新しく作成された Elasticsearch データ ソース項目が [データ ソースの選択] ダイアログに表示されます。

## その他のリソース

- [Elasticsearch ドキュメント](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Elasticsearch SQL ドキュメント](https://www.elastic.co/guide/en/elasticsearch/reference/current/xpack-sql.html)

## API リファレンス

<Tabs groupId="code" queryString>
<TabItem value="aspnet" label="ASP.NET" default>

* [RVElasticsearchDataSource](https://help.revealbi.io/api/aspnet/latest/Reveal.Sdk.Data.Elasticsearch.RVElasticsearchDataSource.html) - Elasticsearch データ ソースを表します
* [RVElasticsearchDataSourceItem](https://help.revealbi.io/api/aspnet/latest/Reveal.Sdk.Data.Elasticsearch.RVElasticsearchDataSourceItem.html) - Elasticsearch データ ソース項目を表します

</TabItem>
<TabItem value="node" label="Node.js">

* [RVElasticsearchDataSource](https://help.revealbi.io/api/javascript/latest/classes/rvelasticsearchdatasource.html) - Elasticsearch データ ソースを表します
* [RVElasticsearchDataSourceItem](https://help.revealbi.io/api/javascript/latest/classes/rvelasticsearchdatasourceitem.html) - Elasticsearch データ ソース項目を表します

</TabItem>
<TabItem value="java" label="Java">

* [RVElasticsearchDataSource](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVElasticsearchDataSource.html) - Elasticsearch データ ソースを表します
* [RVElasticsearchDataSourceItem](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVElasticsearchDataSourceItem.html) - Elasticsearch データ ソース項目を表します

</TabItem>
</Tabs>
