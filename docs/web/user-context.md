import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Understanding User Context

Sending data from a web client to a server application is a necessity when building modern web applications. One approach is using HTTP headers, for example to pass an authentication token (e.g., a JWT token) that your server validates, or a choice that the user made on the page. HTTPS encrypts the headers in transit, but anyone can change the headers that their own client sends, so your server must check every value it receives.

In Reveal, The User Context is an object that can include the identity of the authenticated user of the application, as well as other key information you might need to execute server requests in the context of a specific user. The User Context can be used by Reveal SDK providers such as the `IRVDashboardProvider`, `IRVAuthenticationProvider`, `IRVDataSourceProvider` and others to restrict, or define, what permissions the user has.

The user context within the Reveal SDK is represented by a user context provider (the `IRVUserContextProvider` interface in ASP.NET, the `IRVServletUserContextProvider` interface in Java, or a function in Node.js) and the `RVUserContext` object. The `RVUserContext` is a default implementation of `IRVUserContext`, which provides the ability to store the user id of the current user, as well as the ability to retrieve and store additional properties related to a request that can be used in other areas of the Reveal SDK, like the `IRVObjectFilter`, the `IRVDashboardProvider` and the `IRVDataSourceProvider`.

Follow these steps to implement the `UserContextProvider`.

**Step 1** - Create the user context provider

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

Reveal can call the provider without a request. In that case, `aspnetContext` is `null`.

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

In `main.ts`, import `reveal` and the types that **Step 1** and **Step 2** use, in place of `require('reveal-sdk-node')` from [Installing the Server SDK](install-server-sdk.md#nodejs), and add the function. The project needs the settings described in the note in [Creating the User Context Provider](#creating-the-user-context-provider).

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

**Step 2** - Register the user context provider with the Reveal SDK.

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

In the servlet registration from [Installing the Server SDK](install-server-sdk.md#java), pass the provider as the second argument of the `RevealEngineServlet` constructor.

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

In `main.js`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](install-server-sdk.md#nodejs) with the following code, placed after the function. Don't mount a second Reveal middleware on the same path.

  ```js
  const revealOptions = {
    userContextProvider: userContextProvider
  };
  app.use('/', reveal(revealOptions));
  ```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">    

In `main.ts`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](install-server-sdk.md#nodejs) with the following code, placed after the function. Don't mount a second Reveal middleware on the same path.

  ```ts
  const revealOptions: RevealOptions = {
    userContextProvider: userContextProvider
  };
  app.use('/', reveal(revealOptions));
  ```

  </TabItem>
</Tabs>

Your server now creates a user context for each request. To send additional values from the client, use the client-side callback `setAdditionalHeadersProvider`.


#### Passing Client-Side Headers

To pass values from the client to your `UserContextProvider`, set a callback function with `setAdditionalHeadersProvider`. Reveal calls it before a request to the Reveal server and adds the headers that it returns to the request.

The callback function returns an object with the headers, such as `{ 'x-order-year': '2025' }`, or a `Promise` that resolves to that object. Use these headers for choices that the user makes, such as the year of the orders to show.

:::caution

Never use these headers to decide who the user is or what they may see. Any client can change them. Take the user ID, the roles and every other value that limits access from the identity your server has verified: an authentication cookie, a validated token, or your own session store.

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

## Example: Combining the Signed-In User with a Client Value

:::tip
To limit which rows each user can read, start with [row-level security](row-level-security.md): a row filter you set in the data source provider is applied to every query that reads the data source item, with no custom query or stored procedure parameters needed.
:::

This example shows customers their own orders for the year they select on the page:

- The customer ID and the roles come from the user that your server has authenticated.
- The year is the only value from the client. The client sends it in a header, and the server accepts it only if it's an integer in an allowed range.
- The data source provider serves two items, a stored procedure and a parameterized custom query. Both receive the customer ID and the year as parameters. The provider rejects everything else.

Before you start, you need:

- A server that already authenticates its users. In ASP.NET, each user needs a `customer_id` claim, and the object filter reads the role claims. In Node.js, your authentication middleware must set `request.user` to an object with `id`, `customerId` and `roles`, an array of strings.
- A SQL Server database with an `Orders` table that has the `CustomerID` and `OrderDate` columns, and a stored procedure named `OrdersByCustomer` that takes the `@CustomerID` and `@Year` parameters and returns only the orders of that customer in that year.

The example has its own user context provider and registration. If you added the code from **Step 1** and **Step 2** to your project, first remove it and restore the lines that it replaced.

### Creating the User Context Provider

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

In `main.js`, add the following code after the `var reveal = require('reveal-sdk-node');` line from [Installing the Server SDK](install-server-sdk.md#nodejs).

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

In `main.ts`, import `reveal` and the types that this example uses, in place of `require('reveal-sdk-node')` from [Installing the Server SDK](install-server-sdk.md#nodejs), and add the function.

:::note

`reveal-sdk-node` is a CommonJS package, so this code requires a project that compiles to CommonJS. Don't set `"type": "module"` in `package.json`. In `tsconfig.json`, set `"module": "commonjs"`, `"esModuleInterop": true` and `"verbatimModuleSyntax": false`. The file that `npx tsc --init` creates turns `verbatimModuleSyntax` on.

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

The user context holds the customer ID only if the user has one, and the year only if it passes the check. The data source provider rejects any request without a customer ID, and requests for the two items without a year. Reveal can also call the user context provider without a request, passing `null`, so the code allows for it.

### Using the User Context in the DataSourceProvider

The data source and the data source item that your provider receives come from the client. Write both provider methods as an allowlist: return only the data sources and items your application serves, and throw an exception for anything else. Returning `null` keeps the item as the client sent it. For each item you serve, set everything that decides what it reads, using values from your server. The client only chooses one of the two items by its ID.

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

In `main.js`, add the following code after the user context provider.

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

In `main.ts`, add the following code after the user context provider.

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

The customer ID and the year reach the database as parameters. Never concatenate values into the text of a query.

### Using the User Context in the ObjectFilterProvider

An object filter decides which tables, views and stored procedures of a database are listed when a user browses the data source in the client. In this example, every user sees the `Products` table in the list, and only users with the `Manager` role also see the `Employees` table. In ASP.NET, implement `IRVObjectFilter`. In Node.js, use the `dataSourceItemFilter` option.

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

In `main.js`, add the following code after the data source provider.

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

In `main.ts`, add the following code after the data source provider.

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

The object filter doesn't control access to data. It only decides which items are listed: a client can still request an item that isn't in the list, and the filter isn't called for the items that your page passes to `RevealDataSources`. The data source provider controls access. In this example, it rejects both tables until you add them to its allowlist.

:::

### Registering the Providers

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Replace the `AddReveal()` call that you added in [Installing the Server SDK](install-server-sdk.md) with the following code, which registers the SQL Server data source and all the providers. The data source is in a separate NuGet package, `Reveal.Sdk.Data.Microsoft.SqlServer`. See [Supported Data Sources](datasources.md#supported-data-sources). Keep the `using` directives at the top of `Program.cs`.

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

In `main.js`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](install-server-sdk.md#nodejs) with the following code, placed after the provider functions and after your authentication middleware. Don't mount a second Reveal middleware on the same path.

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

In `main.ts`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](install-server-sdk.md#nodejs) with the following code, placed after the provider functions and after your authentication middleware. Don't mount a second Reveal middleware on the same path.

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

Your authentication must run before Reveal handles the request. In ASP.NET, call `app.UseAuthentication()` before `app.MapControllers()`. To provide the credentials of the database, see [Authentication](authentication.md).

### Creating the HTML Client

The page has a year selector and offers the two items. The IDs of the data source and the items must match the IDs in the data source provider. The page doesn't send a customer ID or a role.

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

Set the base URL to the address of your server. If you created the Node.js server in [Installing the Server SDK](install-server-sdk.md#nodejs), use `http://localhost:8080/`.

If the page and the server have different origins, the CORS policy of the server must allow the origin of the page and the `x-order-year` header. If your users sign in with a cookie, the policy must also allow credentials, and the page must set `RevealSdkSettings.requestWithCredentialsFlag = true`.

The page passes no data source that users can browse, so the object filter isn't used yet. To let users browse the database, pass `[dataSource]` as the first argument of `RevealDataSources`.

## Security Considerations

When you use the user context to decide what a request reads, consider the following:

- Take the user ID, the roles and every other value that limits access from the user that your server has authenticated, never from a value that the client sends.
- Validate every value from the client. Check its type and compare it with a range or a list of values that you allow, and reject the request if it doesn't match.
- Write the data source provider as an allowlist, and set everything that decides what an item reads on the server.
- Pass values as parameters of the custom query or the stored procedure. Never concatenate them into SQL.
- Don't use the object filter to protect data. It only decides which items are listed in the client.
- Use HTTPS for secure transport: This encrypts the data during transmission, preventing it from being intercepted.

For more information, refer to the [Reveal BI SDK documentation](https://help.revealbi.io/api/javascript/latest/).