import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# データ ソースの置き換え

Reveal SDK をアプリケーションに埋め込む場合、実行時にデータ ソースの接続の詳細を置き換えることができます。これにより、使用するデータ ソースに応じて、テーブル、ポート、データベース、スキーマ、ホスト、ファイルの場所など、データ ソースのさまざまなプロパティを変更できます。

Reveal SDK では、データ ソース プロバイダーを使用して、開発者がデータ ソースの詳細を変更できます。また、[ユーザー コンテキスト](user-context.md)も提供されるため、現在のユーザーに関する情報とそのユーザーのプロパティを使用して、適切なデータを読み込むことができます。

データ ソース プロバイダーは、次の 2 つの手順で作成できます。

**手順 1** - データ ソース プロバイダーを作成します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using System.Threading.Tasks;
using Reveal.Sdk;
using Reveal.Sdk.Data;

public class DataSourceProvider : IRVDataSourceProvider
{
    public Task<RVDataSourceItem> ChangeDataSourceItemAsync(IRVUserContext userContext, string dashboardId, RVDataSourceItem dataSourceItem)
    {
        return Task.FromResult<RVDataSourceItem>(null);
    }

    public Task<RVDashboardDataSource> ChangeDataSourceAsync(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        return Task.FromResult<RVDashboardDataSource>(null);
    }
}
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
public class DataSourceProvider implements IRVDataSourceProvider {

	public RVDashboardDataSource changeDataSource(IRVUserContext userContext, RVDashboardDataSource dataSource) {
		return null;
	}

	public RVDataSourceItem changeDataSourceItem(IRVUserContext userContext, String dashboardsID, RVDataSourceItem dataSourceItem) {
		return null;
	}
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js では、データ ソース プロバイダーはクラスではなく 2 つの非同期関数です。`main.js` で、「[Server SDK のインストール](install-server-sdk.md)」の `var reveal = require('reveal-sdk-node');` 行の後に、これらの関数を追加します。

```js title="main.js"
const dataSourceProvider = async (userContext, dataSource) => {
    return null;
};

const dataSourceItemProvider = async (userContext, dataSourceItem) => {
    return null;
};
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

Node.js では、データ ソース プロバイダーはクラスではなく 2 つの非同期関数です。`main.ts` で、「[Server SDK のインストール](install-server-sdk.md)」の `require('reveal-sdk-node')` の代わりに、`reveal` とこのページの例で使用する型をインポートし、これらの関数を追加します。

:::note

`reveal-sdk-node` は CommonJS パッケージのため、このコードには CommonJS にコンパイルするプロジェクトが必要です。`package.json` に `"type": "module"` を設定しないでください。`tsconfig.json` では、`"module": "commonjs"`、`"esModuleInterop": true`、`"verbatimModuleSyntax": false` を設定します。`npx tsc --init` で作成されるファイルでは、`verbatimModuleSyntax` が有効になっています。

:::

```ts title="main.ts"
import reveal, {
    IRVUserContext,
    RevealOptions,
    RVDashboardDataSource,
    RVDataSourceItem
} from 'reveal-sdk-node';

const dataSourceProvider = async (userContext: IRVUserContext | null, dataSource: RVDashboardDataSource) => {
    return null;
};

const dataSourceItemProvider = async (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => {
    return null;
};
```

  </TabItem>

</Tabs>

これらの例のように `null` を返すと、元のデータ ソースまたはデータ ソース項目がそのまま使用されます。1 つのリクエスト内の複数の項目が同じデータ ソースを共有する場合は、すべての項目に対してそのデータ ソースを同じように変更してください。`null` を返した項目も含め、Reveal はそれらをすべて 1 つのデータ ソースから読み取ります。

**手順 2** - データ ソース プロバイダーを Reveal SDK に登録します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
builder.Services.AddControllers().AddReveal( builder =>
{
    builder.AddDataSourceProvider<DataSourceProvider>();
});
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
new RevealServerBuilder()
    .setDataSourceProvider(new DataSourceProvider())
    .build();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`main.js` で、「[Server SDK のインストール](install-server-sdk.md)」で追加した `app.use('/', reveal());` 行を、2 つの関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

```js title="main.js"
const revealOptions = {
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

`main.ts` で、「[Server SDK のインストール](install-server-sdk.md)」で追加した `app.use('/', reveal());` 行を、2 つの関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

```ts title="main.ts"
const revealOptions: RevealOptions = {
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

</Tabs>

