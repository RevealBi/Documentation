import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# ユーザー コンテキスト

最新の Web アプリケーションを構築する場合、Web クライアントからサーバー アプリケーションにデータを送信することが必要です。1 つのアプローチは HTTP ヘッダーを使用することです。たとえば、サーバーが検証する認証トークン (JWT トークンなど) や、ユーザーがページで選択した値を渡すことができます。HTTPS は送信中のヘッダーを暗号化しますが、クライアントが送信するヘッダーは誰でも変更できるため、サーバーは受け取ったすべての値を確認する必要があります。

Reveal では、ユーザー コンテキストは、アプリケーションの認証されたユーザーの ID と、特定のユーザーのコンテキストでサーバー リクエストを実行するために必要なその他の重要な情報を含めることができるオブジェクトです。ユーザー コンテキストは、`IRVDashboardProvider`、`IRVAuthenticationProvider`、`IRVDataSourceProvider` などの Reveal SDK プロバイダーで使用して、ユーザーが持つアクセス許可を制限または定義できます。

Reveal SDK 内のユーザー コンテキストは、ユーザー コンテキスト プロバイダー (ASP.NET では `IRVUserContextProvider` インターフェイス、Java では `IRVServletUserContextProvider` インターフェイス、Node.js では関数) と `RVUserContext` オブジェクトによって表されます。`RVUserContext` は `IRVUserContext` のデフォルト実装であり、現在のユーザーのユーザー ID を保存する機能と、Reveal SDK の他の領域 (`IRVObjectFilter`、`IRVDashboardProvider`、`IRVDataSourceProvider` など) で使用できるリクエストに関連する追加のプロパティを取得して保存する機能を提供します。

`UserContextProvider` を実装するには、次の手順に従います:

**手順 1** - ユーザー コンテキスト プロバイダーを作成します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

  ```cs
  using System.Collections.Generic;
  using Microsoft.AspNetCore.Http;
  using Reveal.Sdk;

  internal class UserContextProvider : IRVUserContextProvider
  {
      public IRVUserContext GetUserContext(HttpContext aspnetContext)       
      {
          //when using standard auth mechanisms, the userId can be obtained using aspnetContext.User.Identity.Name.
          var userIdentityName = aspnetContext?.User.Identity?.Name;
          var userId = (userIdentityName != null) ? userIdentityName : "guest";
          
          var props = new Dictionary<string, object>() { { "some-property", aspnetContext?.Request.Cookies["some-cookie-name"] } };

          return new RVUserContext(userId, props);
      }    
  }
  ```

Reveal は、リクエストなしでプロバイダーを呼び出すことがあります。その場合、`aspnetContext` は `null` です。

  </TabItem>

  <TabItem value="java" label="Java">

  ```java
  import io.revealbi.core.IRVUserContext;
  import io.revealbi.core.RVUserContext;
  import io.revealbi.servlet.IRVServletUserContextProvider;
  import jakarta.servlet.http.HttpServletRequest;
  import java.util.HashMap;

  public class UserContextProvider implements IRVServletUserContextProvider {
    @Override
    public IRVUserContext getUserContext(HttpServletRequest request) {
      // this can be used to store values coming from the request.
      var props = new HashMap<String, Object>();
      props.put("some-property", "some-value");

      return new RVUserContext("user identifier", props);
    }
  }
  ```

  </TabItem>

  <TabItem value="node" label="Node.js">    

  ```js
  const userContextProvider = (request) => {
    // this can be used to store values coming from the request.
    var props = new Map();
    props.set("some-property", "some-value"); 
    
    return new reveal.RVUserContext("user identifier", props);
  };
  ```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">    

`main.ts` で、「[Server SDK のインストール](install-server-sdk.md#nodejs)」の `require('reveal-sdk-node')` の代わりに、`reveal` と**手順 1** および**手順 2** で使用する型をインポートし、関数を追加します。プロジェクトには、「[ユーザー コンテキスト プロバイダーの作成](#ユーザー-コンテキスト-プロバイダーの作成)」の注記で説明している設定が必要です。

  ```ts
  import { IncomingMessage } from 'http';
  import reveal, { RevealOptions, RVUserContext } from 'reveal-sdk-node';

  const userContextProvider = (request:IncomingMessage) => {
    // this can be used to store values coming from the request.
    var props = new Map<string, Object>();
    props.set("some-property", "some-value"); 
    
    return new RVUserContext("user identifier", props);
  };
  ```

  </TabItem>
</Tabs>

**手順 2** - ユーザー コンテキスト プロバイダーを Reveal SDK に登録します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

  ```cs
  builder.Services.AddControllers().AddReveal( builder =>
  {
      builder.AddUserContextProvider<UserContextProvider>();
  });
  ```

  </TabItem>

  <TabItem value="java" label="Java">

「[Server SDK のインストール](install-server-sdk.md#java)」のサーブレットの登録で、プロバイダーを `RevealEngineServlet` コンストラクターの 2 番目の引数として渡します。

  ```java
  import io.revealbi.core.RevealServerBuilder;
  import io.revealbi.servlet.RevealEngineServlet;

  RevealEngineServlet servlet = new RevealEngineServlet(
      new RevealServerBuilder()
          .build(),
      new UserContextProvider());
  ```

  </TabItem>

  <TabItem value="node" label="Node.js">    

`main.js` で、「[Server SDK のインストール](install-server-sdk.md#nodejs)」で追加した `app.use('/', reveal());` 行を、関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

  ```js
  const revealOptions = {
    userContextProvider: userContextProvider
  };
  app.use('/', reveal(revealOptions));
  ```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">    

`main.ts` で、「[Server SDK のインストール](install-server-sdk.md#nodejs)」で追加した `app.use('/', reveal());` 行を、関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

  ```ts
  const revealOptions: RevealOptions = {
    userContextProvider: userContextProvider
  };
  app.use('/', reveal(revealOptions));
  ```

  </TabItem>
</Tabs>

これで、サーバーはリクエストごとにユーザー コンテキストを作成します。クライアントから追加の値を送信するには、クライアント側のコールバック `setAdditionalHeadersProvider` を使用します。


#### クライアント側ヘッダーの受け渡し

クライアントから `UserContextProvider` に値を渡すには、`setAdditionalHeadersProvider` でコールバック関数を設定します。Reveal は、Reveal サーバーへのリクエストの前にこの関数を呼び出し、返されたヘッダーをリクエストに追加します。

コールバック関数は、`{ 'x-order-year': '2025' }` のようなヘッダーを含むオブジェクト、またはそのオブジェクトに解決される `Promise` を返します。これらのヘッダーは、表示する注文の年など、ユーザーが選択する値に使用してください。

:::caution

ユーザーが誰であるか、またはユーザーが何を参照できるかを、これらのヘッダーで決定しないでください。ヘッダーはどのクライアントでも変更できます。ユーザー ID、ロール、およびアクセスを制限するその他のすべての値は、認証 Cookie、検証済みのトークン、独自のセッション ストアなど、サーバーが検証した ID から取得してください。

:::

<Tabs groupId="code" queryString>
  <TabItem value="javascript" label="JavaScript" default>

```js
RevealSdkSettings.setAdditionalHeadersProvider(function (url) {
  var headers = {};
  headers["x-header-one"] = "single_value";
  headers["x-header-two"] = ["value_1", "value_2"];
  return headers;
});
```
  </TabItem>
  <TabItem value="typescript" label="TypeScript" default>

```ts
RevealSdkSettings.setAdditionalHeadersProvider((url: string) => {
  var headers: Record<string, any> = {};
  headers["x-header-one"] = "single_value";
  headers["x-header-two"] = ["value_1", "value_2"];
  return headers;
});
```
  </TabItem>
</Tabs>

## 例: サインインしたユーザーとクライアントの値の組み合わせ

:::tip
各ユーザーが読み取れる行を制限するには、まず[行レベル セキュリティ](row-level-security.md)を使用してください。データ ソース プロバイダーで設定した行フィルターは、そのデータ ソース項目を読み取るすべてのクエリに適用されるため、カスタム クエリやストアド プロシージャーのパラメーターは必要ありません。
:::

この例では、顧客がページで選択した年の、その顧客自身の注文を表示します。

- 顧客 ID とロールは、サーバーが認証したユーザーから取得します。
- クライアントから受け取る値は年だけです。クライアントは年をヘッダーで送信し、サーバーは許可された範囲内の整数である場合にのみ受け入れます。
- データ ソース プロバイダーは、ストアド プロシージャーとパラメーター化されたカスタム クエリの 2 つの項目を提供します。どちらも顧客 ID と年をパラメーターとして受け取ります。プロバイダーはそれ以外をすべて拒否します。

始める前に、次のものが必要です。

- ユーザーの認証をすでに行っているサーバー。ASP.NET では、各ユーザーに `customer_id` クレームが必要です。また、オブジェクト フィルターはロール クレームを読み取ります。Node.js では、認証ミドルウェアが、`id`、`customerId`、および文字列の配列である `roles` を持つオブジェクトを `request.user` に設定する必要があります。
- `CustomerID` 列と `OrderDate` 列を持つ `Orders` テーブル、および `@CustomerID` パラメーターと `@Year` パラメーターを受け取り、その顧客のその年の注文のみを返す `OrdersByCustomer` という名前のストアド プロシージャーがある SQL Server データベース。

この例には、独自のユーザー コンテキスト プロバイダーと登録が含まれています。**手順 1** と**手順 2** のコードをプロジェクトに追加した場合は、先にそのコードを削除し、置き換えた行を元に戻してください。

### ユーザー コンテキスト プロバイダーの作成

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Reveal.Sdk;

public class UserContextProvider : IRVUserContextProvider
{
    private const int MinYear = 2023;
    private const int MaxYear = 2025;

    public IRVUserContext GetUserContext(HttpContext aspnetContext)
    {
        // The signed-in user, as your authentication middleware established it
        var user = aspnetContext?.User;
        var properties = new Dictionary<string, object>();

        var customerId = user?.FindFirstValue("customer_id");
        if (!string.IsNullOrEmpty(customerId))
        {
            properties["customer_id"] = customerId;
        }

        // The only value from the client: keep it only if it's an integer in the allowed range
        var header = aspnetContext?.Request.Headers["x-order-year"].ToString();
        if (int.TryParse(header, NumberStyles.None, CultureInfo.InvariantCulture, out var year)
            && year >= MinYear && year <= MaxYear)
        {
            properties["year"] = year;
        }

        return new RVUserContext(user?.FindFirstValue(ClaimTypes.NameIdentifier), properties)
        {
            Roles = user?.FindAll(ClaimTypes.Role).Select(c => c.Value).ToArray()
        };
    }
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`main.js` で、「[Server SDK のインストール](install-server-sdk.md#nodejs)」の `var reveal = require('reveal-sdk-node');` 行の後に、次のコードを追加します。

```js title="main.js"
const MIN_YEAR = 2023;
const MAX_YEAR = 2025;

const userContextProvider = (request) => {
    // The signed-in user, as your authentication middleware established it
    const user = request?.user;
    const userContext = new reveal.RVUserContext(user?.id, new Map());
    userContext.roles = user?.roles ?? [];

    if (user?.customerId) {
        userContext.setClaim("customer_id", user.customerId);
    }

    // The only value from the client: keep it only if it's an integer in the allowed range
    const header = String(request?.headers["x-order-year"]);
    const year = /^\d{4}$/.test(header) ? Number(header) : 0;
    if (year >= MIN_YEAR && year <= MAX_YEAR) {
        userContext.setClaim("year", year);
    }

    return userContext;
};
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

`main.ts` で、「[Server SDK のインストール](install-server-sdk.md#nodejs)」の `require('reveal-sdk-node')` の代わりに、`reveal` とこの例で使用する型をインポートし、関数を追加します。

:::note

`reveal-sdk-node` は CommonJS パッケージのため、このコードには CommonJS にコンパイルするプロジェクトが必要です。`package.json` に `"type": "module"` を設定しないでください。`tsconfig.json` では、`"module": "commonjs"`、`"esModuleInterop": true`、`"verbatimModuleSyntax": false` を設定します。`npx tsc --init` で作成されるファイルでは、`verbatimModuleSyntax` が有効になっています。

:::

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

const MIN_YEAR = 2023;
const MAX_YEAR = 2025;

const userContextProvider = (request: IncomingMessage) => {
    // The signed-in user, as your authentication middleware established it
    const user = (request as any)?.user;
    const userContext = new RVUserContext(user?.id, new Map<string, Object>());
    userContext.roles = user?.roles ?? [];

    if (user?.customerId) {
        userContext.setClaim("customer_id", user.customerId);
    }

    // The only value from the client: keep it only if it's an integer in the allowed range
    const header = String(request?.headers["x-order-year"]);
    const year = /^\d{4}$/.test(header) ? Number(header) : 0;
    if (year >= MIN_YEAR && year <= MAX_YEAR) {
        userContext.setClaim("year", year);
    }

    return userContext;
};
```

  </TabItem>

</Tabs>

ユーザー コンテキストには、ユーザーが顧客 ID を持つ場合にのみ顧客 ID が、検証に合格した場合にのみ年が格納されます。データ ソース プロバイダーは、顧客 ID がないリクエストと、年がない 2 つの項目へのリクエストを拒否します。Reveal は、リクエストなしで `null` を渡してユーザー コンテキスト プロバイダーを呼び出すこともあるため、コードはその場合にも対応しています。

### DataSourceProvider でのユーザー コンテキストの使用

プロバイダーが受け取るデータ ソースとデータ ソース項目は、クライアントから送信されたものです。プロバイダーの両方のメソッドを許可リストとして実装してください。アプリケーションが提供するデータ ソースと項目のみを返し、それ以外に対しては例外をスローします。`null` を返すと、項目はクライアントが送信したとおりのまま保持されます。提供する項目ごとに、読み取る内容を決定するすべてのプロパティを、サーバー側の値を使用して設定します。クライアントは、2 つの項目のいずれかを ID で選択するだけです。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Reveal.Sdk;
using Reveal.Sdk.Data;
using Reveal.Sdk.Data.Microsoft.SqlServer;

public class DataSourceProvider : IRVDataSourceProvider
{
    private const string DatabaseName = "your-database";

    public async Task<RVDataSourceItem> ChangeDataSourceItemAsync(IRVUserContext userContext, string dashboardId, RVDataSourceItem dataSourceItem)
    {
        await ChangeDataSourceAsync(userContext, dataSourceItem.DataSource);

        if (dataSourceItem is not RVSqlServerDataSourceItem sqlItem)
        {
            throw new InvalidOperationException("This data source item is not available.");
        }

        var customerId = GetCustomerId(userContext);
        if (!userContext.Properties.TryGetValue("year", out var year))
        {
            throw new InvalidOperationException("The year is missing or not valid.");
        }

        // Replace everything the client can send that decides what the item reads
        sqlItem.Database = DatabaseName;
        sqlItem.Schema = "dbo";
        sqlItem.Table = null;
        sqlItem.Procedure = null;
        sqlItem.ProcedureParameters = null;
        sqlItem.CustomQuery = null;
        sqlItem.CustomQueryParameters = null;

        switch (sqlItem.Id)
        {
            case "CustomerOrders":
                sqlItem.Procedure = "OrdersByCustomer";
                sqlItem.ProcedureParameters = new Dictionary<string, object>
                {
                    ["@CustomerID"] = customerId,
                    ["@Year"] = year
                };
                return sqlItem;

            case "CustomerOrderList":
                sqlItem.CustomQuery =
                    "SELECT * FROM [dbo].[Orders] WHERE [CustomerID] = @customerId AND YEAR([OrderDate]) = @year";
                sqlItem.CustomQueryParameters = new Dictionary<string, object>
                {
                    ["@customerId"] = customerId,
                    ["@year"] = year
                };
                return sqlItem;

            default:
                // Refuse every item your application doesn't serve
                throw new InvalidOperationException("This data source item is not available.");
        }
    }

    public Task<RVDashboardDataSource> ChangeDataSourceAsync(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        // Refuse users without a customer ID, including users who aren't signed in
        GetCustomerId(userContext);

        if (dataSource is RVSqlServerDataSource sqlServer && sqlServer.Id == "OrdersDataSource")
        {
            sqlServer.Host = "your-host";
            sqlServer.Port = 1433;
            sqlServer.Database = DatabaseName;
            sqlServer.Schema = "dbo";
            return Task.FromResult(dataSource);
        }

        // Refuse every data source your application doesn't serve
        throw new InvalidOperationException("This data source is not available.");
    }

    private static string GetCustomerId(IRVUserContext userContext)
    {
        if (userContext?.Properties != null
            && userContext.Properties.TryGetValue("customer_id", out var value) && value is string customerId)
        {
            return customerId;
        }

        throw new InvalidOperationException("The user has no customer ID.");
    }
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`main.js` で、ユーザー コンテキスト プロバイダーの後に次のコードを追加します。

```js title="main.js"
const DATABASE = "your-database";

const getCustomerId = (userContext) => {
    const customerId = userContext?.properties.get("customer_id");
    if (!customerId) {
        throw new Error("The user has no customer ID.");
    }
    return customerId;
};

const dataSourceItemProvider = async (userContext, dataSourceItem) => {
    await dataSourceProvider(userContext, dataSourceItem.dataSource);

    if (!(dataSourceItem instanceof reveal.RVSqlServerDataSourceItem)) {
        throw new Error("This data source item is not available.");
    }

    const customerId = getCustomerId(userContext);
    const year = userContext?.properties.get("year");
    if (!year) {
        throw new Error("The year is missing or not valid.");
    }

    // Replace everything the client can send that decides what the item reads
    dataSourceItem.database = DATABASE;
    dataSourceItem.schema = "dbo";
    dataSourceItem.table = null;
    dataSourceItem.procedure = null;
    dataSourceItem.procedureParameters = null;
    dataSourceItem.customQuery = null;
    dataSourceItem.customQueryParameters = null;

    switch (dataSourceItem.id) {
        case "CustomerOrders":
            dataSourceItem.procedure = "OrdersByCustomer";
            dataSourceItem.procedureParameters = {
                "@CustomerID": customerId,
                "@Year": year
            };
            return dataSourceItem;

        case "CustomerOrderList":
            dataSourceItem.customQuery =
                "SELECT * FROM [dbo].[Orders] WHERE [CustomerID] = @customerId AND YEAR([OrderDate]) = @year";
            dataSourceItem.customQueryParameters = {
                "@customerId": customerId,
                "@year": year
            };
            return dataSourceItem;

        default:
            // Refuse every item your application doesn't serve
            throw new Error("This data source item is not available.");
    }
};

const dataSourceProvider = async (userContext, dataSource) => {
    // Refuse users without a customer ID, including users who aren't signed in
    getCustomerId(userContext);

    if (dataSource instanceof reveal.RVSqlServerDataSource && dataSource.id === "OrdersDataSource") {
        dataSource.host = "your-host";
        dataSource.port = 1433;
        dataSource.database = DATABASE;
        dataSource.schema = "dbo";
        return dataSource;
    }

    // Refuse every data source your application doesn't serve
    throw new Error("This data source is not available.");
};
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

`main.ts` で、ユーザー コンテキスト プロバイダーの後に次のコードを追加します。

```ts title="main.ts"
const DATABASE = "your-database";

const getCustomerId = (userContext: IRVUserContext | null) => {
    const customerId = userContext?.properties.get("customer_id");
    if (!customerId) {
        throw new Error("The user has no customer ID.");
    }
    return customerId;
};

const dataSourceItemProvider = async (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => {
    await dataSourceProvider(userContext, dataSourceItem.dataSource);

    if (!(dataSourceItem instanceof RVSqlServerDataSourceItem)) {
        throw new Error("This data source item is not available.");
    }

    const customerId = getCustomerId(userContext);
    const year = userContext?.properties.get("year");
    if (!year) {
        throw new Error("The year is missing or not valid.");
    }

    // Replace everything the client can send that decides what the item reads
    dataSourceItem.database = DATABASE;
    dataSourceItem.schema = "dbo";
    dataSourceItem.table = null;
    dataSourceItem.procedure = null;
    dataSourceItem.procedureParameters = null;
    dataSourceItem.customQuery = null;
    dataSourceItem.customQueryParameters = null;

    switch (dataSourceItem.id) {
        case "CustomerOrders":
            dataSourceItem.procedure = "OrdersByCustomer";
            dataSourceItem.procedureParameters = {
                "@CustomerID": customerId,
                "@Year": year
            };
            return dataSourceItem;

        case "CustomerOrderList":
            dataSourceItem.customQuery =
                "SELECT * FROM [dbo].[Orders] WHERE [CustomerID] = @customerId AND YEAR([OrderDate]) = @year";
            dataSourceItem.customQueryParameters = {
                "@customerId": customerId,
                "@year": year
            };
            return dataSourceItem;

        default:
            // Refuse every item your application doesn't serve
            throw new Error("This data source item is not available.");
    }
};

const dataSourceProvider = async (userContext: IRVUserContext | null, dataSource: RVDashboardDataSource) => {
    // Refuse users without a customer ID, including users who aren't signed in
    getCustomerId(userContext);

    if (dataSource instanceof RVSqlServerDataSource && dataSource.id === "OrdersDataSource") {
        dataSource.host = "your-host";
        dataSource.port = 1433;
        dataSource.database = DATABASE;
        dataSource.schema = "dbo";
        return dataSource;
    }

    // Refuse every data source your application doesn't serve
    throw new Error("This data source is not available.");
};
```

  </TabItem>

</Tabs>

顧客 ID と年は、パラメーターとしてデータベースに渡されます。クエリのテキストに値を連結しないでください。

### ObjectFilterProvider でのユーザー コンテキストの使用

オブジェクト フィルターは、ユーザーがクライアントでデータ ソースを参照するときに、データベースのどのテーブル、ビュー、ストアド プロシージャーを一覧に表示するかを決定します。この例では、すべてのユーザーの一覧に `Products` テーブルが表示され、`Manager` ロールを持つユーザーの一覧にのみ `Employees` テーブルも表示されます。ASP.NET では、`IRVObjectFilter` を実装します。Node.js では、`dataSourceItemFilter` オプションを使用します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using System.Linq;
using System.Threading.Tasks;
using Reveal.Sdk;
using Reveal.Sdk.Data;
using Reveal.Sdk.Data.Microsoft.SqlServer;

public class ObjectFilterProvider : IRVObjectFilter
{
    public Task<bool> Filter(IRVUserContext userContext, RVDashboardDataSource dataSource)
    {
        return Task.FromResult(true);
    }

    public Task<bool> Filter(IRVUserContext userContext, RVDataSourceItem dataSourceItem)
    {
        // The roles that the user context provider read from the signed-in user
        var isManager = userContext is RVUserContext user && user.Roles.Contains("Manager");

        var isListed = dataSourceItem is RVSqlServerDataSourceItem sqlItem
            && (sqlItem.Table == "Products" || (sqlItem.Table == "Employees" && isManager));

        return Task.FromResult(isListed);
    }
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`main.js` で、データ ソース プロバイダーの後に次のコードを追加します。

```js title="main.js"
const dataSourceItemFilter = async (userContext, dataSourceItem) => {
    // The roles that the user context provider read from the signed-in user
    const isManager = userContext instanceof reveal.RVUserContext && userContext.roles.includes("Manager");

    return dataSourceItem instanceof reveal.RVSqlServerDataSourceItem
        && (dataSourceItem.table === "Products" || (dataSourceItem.table === "Employees" && isManager));
};
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

`main.ts` で、データ ソース プロバイダーの後に次のコードを追加します。

```ts title="main.ts"
const dataSourceItemFilter = async (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => {
    // The roles that the user context provider read from the signed-in user
    const isManager = userContext instanceof RVUserContext && userContext.roles.includes("Manager");

    return dataSourceItem instanceof RVSqlServerDataSourceItem
        && (dataSourceItem.table === "Products" || (dataSourceItem.table === "Employees" && isManager));
};
```

  </TabItem>

</Tabs>

:::caution

オブジェクト フィルターは、データへのアクセスを制御しません。一覧に表示する項目を決定するだけです。クライアントは一覧にない項目もリクエストできます。また、ページが `RevealDataSources` に渡す項目に対して、フィルターは呼び出されません。アクセスを制御するのはデータ ソース プロバイダーです。この例では、許可リストに追加するまで、データ ソース プロバイダーは両方のテーブルを拒否します。

:::

### プロバイダーの登録

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

「[Server SDK のインストール](install-server-sdk.md)」で追加した `AddReveal()` 呼び出しを、SQL Server データ ソースとすべてのプロバイダーを登録する次のコードに置き換えます。データ ソースは別の NuGet パッケージ `Reveal.Sdk.Data.Microsoft.SqlServer` に含まれています。[サポートされるデータ ソース](datasources.md#サポートされるデータ-ソース)を参照してください。`using` ディレクティブは `Program.cs` の先頭に記述してください。

```cs title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.Data;

builder.Services.AddControllers().AddReveal( builder =>
{
    builder.DataSources.RegisterMicrosoftSqlServer();
    builder.AddUserContextProvider<UserContextProvider>();
    builder.AddDataSourceProvider<DataSourceProvider>();
    builder.AddObjectFilter<ObjectFilterProvider>();
});
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`main.js` で、「[Server SDK のインストール](install-server-sdk.md#nodejs)」で追加した `app.use('/', reveal());` 行を、プロバイダー関数と認証ミドルウェアの後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

```js title="main.js"
const revealOptions = {
    userContextProvider: userContextProvider,
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider,
    dataSourceItemFilter: dataSourceItemFilter
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

`main.ts` で、「[Server SDK のインストール](install-server-sdk.md#nodejs)」で追加した `app.use('/', reveal());` 行を、プロバイダー関数と認証ミドルウェアの後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

```ts title="main.ts"
const revealOptions: RevealOptions = {
    userContextProvider: userContextProvider,
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider,
    dataSourceItemFilter: dataSourceItemFilter
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

</Tabs>

認証は、Reveal がリクエストを処理する前に実行される必要があります。ASP.NET では、`app.MapControllers()` の前に `app.UseAuthentication()` を呼び出します。データベースの資格情報を提供する方法については、[認証](authentication.md)を参照してください。

### HTML クライアントの作成

このページには年のセレクターがあり、2 つの項目を提供します。データ ソースと項目の ID は、データ ソース プロバイダーの ID と一致する必要があります。ページは顧客 ID やロールを送信しません。

```html title="index.html"
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reveal - Customer Orders</title>
</head>
<body>
    <select id="orderYear">
        <option value="2025">2025</option>
        <option value="2024">2024</option>
        <option value="2023">2023</option>
    </select>

    <div id="revealView" style="height: calc(100vh - 25px); width: 100%;"></div>

    <script type="module">
        import {
            RevealDataSources,
            RevealSdkSettings,
            RevealView,
            RVSqlServerDataSource,
            RVSqlServerDataSourceItem
        } from "https://cdn.jsdelivr.net/npm/reveal-sdk/dist/reveal-sdk.esm.js";

        RevealSdkSettings.setBaseUrl("http://localhost:5111/");

        // The only value the client sends: the selected year
        const orderYear = document.getElementById("orderYear");
        RevealSdkSettings.setAdditionalHeadersProvider(() => ({ "x-order-year": orderYear.value }));

        const revealView = new RevealView("#revealView");
        revealView.startInEditMode = true;

        revealView.onDataSourcesRequested = (callback) => {
            const dataSource = new RVSqlServerDataSource();
            dataSource.id = "OrdersDataSource";
            dataSource.title = "Orders";

            const customerOrders = new RVSqlServerDataSourceItem(dataSource);
            customerOrders.id = "CustomerOrders";
            customerOrders.title = "My orders (stored procedure)";

            const customerOrderList = new RVSqlServerDataSourceItem(dataSource);
            customerOrderList.id = "CustomerOrderList";
            customerOrderList.title = "My orders (custom query)";

            callback(new RevealDataSources([], [customerOrders, customerOrderList], false));
        };

        // Request the data again when the user selects another year
        orderYear.addEventListener("change", () => revealView.refreshDashboardData());
    </script>
</body>
</html>
```

ベース URL には、サーバーのアドレスを設定します。「[Server SDK のインストール](install-server-sdk.md#nodejs)」の手順で Node.js サーバーを作成した場合は、`http://localhost:8080/` を使用します。

ページとサーバーのオリジンが異なる場合、サーバーの CORS ポリシーで、ページのオリジンと `x-order-year` ヘッダーを許可する必要があります。ユーザーが Cookie でサインインする場合は、ポリシーで資格情報も許可し、ページで `RevealSdkSettings.requestWithCredentialsFlag = true` を設定する必要があります。

このページは、ユーザーが参照できるデータ ソースを渡していないため、オブジェクト フィルターはまだ使用されません。ユーザーがデータベースを参照できるようにするには、`RevealDataSources` の最初の引数として `[dataSource]` を渡します。

## セキュリティに関する考慮事項

リクエストが読み取る内容をユーザー コンテキストで決定するときは、次の点を考慮してください。

- ユーザー ID、ロール、およびアクセスを制限するその他のすべての値は、クライアントが送信する値からではなく、サーバーが認証したユーザーから取得します。
- クライアントから受け取るすべての値を検証します。型を確認し、許可する範囲または値のリストと比較して、一致しない場合はリクエストを拒否します。
- データ ソース プロバイダーを許可リストとして実装し、項目が読み取る内容を決定するすべてのプロパティをサーバーで設定します。
- 値は、カスタム クエリまたはストアド プロシージャーのパラメーターとして渡します。SQL に連結しないでください。
- データを保護するためにオブジェクト フィルターを使用しないでください。オブジェクト フィルターは、クライアントの一覧に表示する項目を決定するだけです。
- 安全な転送には HTTPS を使用します。これにより、送信中にデータが暗号化され、傍受されなくなります。

詳細については、[Reveal BI SDK ドキュメント](https://help.revealbi.io/api/javascript/latest/)を参照してください。