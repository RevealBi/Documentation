import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Replacing Data Sources

When embedding the Reveal SDK in your application, you can replace the connection details of data sources at runtime. This allows you to change various properties of the data source such as the table, port, database, schema, host, file location, and more depending on the data source being used.

The Reveal SDK utilizes the data source provider to give you, the developer, an opportunity to modify the details of a data source. It also provides the [User Context](user-context.md) so that you can use information about the current user, and properties of that user, to load the appropriate data.

A data source provider can be created with two steps:

**Step 1** - Create the data source provider.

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

In Node.js, the data source provider is two async functions instead of a class. In `main.js`, add them after the `var reveal = require('reveal-sdk-node');` line from [Installing the Server SDK](install-server-sdk.md).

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

In Node.js, the data source provider is two async functions instead of a class. In `main.ts`, import `reveal` and the types that the examples on this page use, in place of `require('reveal-sdk-node')` from [Installing the Server SDK](install-server-sdk.md), and add the functions.

:::note

`reveal-sdk-node` is a CommonJS package, so this code requires a project that compiles to CommonJS. Don't set `"type": "module"` in `package.json`. In `tsconfig.json`, set `"module": "commonjs"`, `"esModuleInterop": true` and `"verbatimModuleSyntax": false`. The file that `npx tsc --init` creates turns `verbatimModuleSyntax` on.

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

Return `null` to keep the original data source or data source item, as these examples do. If several items in a request share a data source, change that data source in the same way for all of them: Reveal reads them all from one data source, including the items for which you return `null`.

**Step 2** - Register the data source provider with the Reveal SDK.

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

In `main.js`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](install-server-sdk.md) with the following code, placed after the two functions. Don't mount a second Reveal middleware on the same path.

```js title="main.js"
const revealOptions = {
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

  <TabItem value="node-ts" label="Node.js - TS">

In `main.ts`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](install-server-sdk.md) with the following code, placed after the two functions. Don't mount a second Reveal middleware on the same path.

```ts title="main.ts"
const revealOptions: RevealOptions = {
    dataSourceProvider: dataSourceProvider,
    dataSourceItemProvider: dataSourceItemProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

</Tabs>

