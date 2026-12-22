---
pagination_next: web/authentication
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Adding a MongoDB Data Source

:::danger breaking changes

Currently, the Reveal SDK is in the process of decoupling the data sources from the Reveal SDK core package. In order to ensure the project's continued functionality, you might be required to install additional packages into your project. Please see the [Supported Data Sources](web/datasources.md#supported-data-sources) topic for more information.

:::

## Installation

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

For ASP.NET applications, you need to install a separate NuGet package to enable MongoDB support:

```bash
dotnet add package Reveal.Sdk.Data.MongoDB
```

Then register the MongoDB data source in `Program.cs`: add `using Reveal.Sdk.Data;`, and change the `AddReveal()` call that you added in [Installing the Server SDK](../install-server-sdk.md) to the following:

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

For Node.js applications, the MongoDB data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

For Node.js applications, the MongoDB data source is already included in the main Reveal SDK package. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
  <TabItem value="java" label="Java">

For Java applications, the MongoDB data source is included in the main Reveal SDK package starting with Java SDK 2.0.0. No additional installation is required beyond the standard Reveal SDK setup.

  </TabItem>
</Tabs>

## On the Client

**Step 1** - Add an event handler for the `RevealView.onDataSourcesRequested` event.

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {
    //add code here
    callback(new RevealDataSources([], [], false));
};
```

**Step 2** - In the `RevealView.onDataSourcesRequested` event handler, create a new instance of the `RVMongoDBDataSource` object. Set the `Title` property to values that correspond to your MongoDB Server. After you have created the `RVMongoDBDataSource` object, add it to the data sources collection.

```js
revealView.onDataSourcesRequested = (callback) => {
    var mongoDataSource = new RVMongoDBDataSource();
    mongoDataSource.title = "My MongoDB";

    callback(new RevealDataSources([mongoDataSource], [], false));
};
```

When the application runs, create a new Visualization and you will see the newly created MongoDB data source listed in the "Select a Data Source" dialog.

![](images/mongodb-data-source.jpg)

**Step 3** - Add a new Data Source Item by creating a new instance of the `RVMongoDBDataSourceItem` object. Set the `id` and `title` properties that correspond to your database collection. After you have created the `RVMongoDBDataSourceItem` object, add it to the data source items collection.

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

When the application runs, create a new Visualization and you will see the newly created MongoDB data source item listed in the "Select a Data Source" dialog.

![](images/mongodb-data-source-item.jpg)

## On the Server

**Step 1** - Create the data source and data source item on the client, but do not provide any connection information. Only provide an `id`, `title`, and/or `subtitle`.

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

**Step 2** - Create the data source provider. In this example, we are providing connection information to connect to our **MongoDB** database that was defined on the client. To achieve this, we determine the type of the data source/item we are working with, and set the available properties on the object.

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

For Java applications, the MongoDB data source is included in the main Reveal SDK package starting with Java SDK 2.0.0. No additional installation is required.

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

**Step 3** - If your MongoDB deployment requires authentication, provide the credentials in one of these ways:

- Include them in the connection string, using the [MongoDB connection string format](https://www.mongodb.com/docs/manual/reference/connection-string/).
- Return an `RVUsernamePasswordDataSourceCredential` from an authentication provider. Pass the user name, the password and, as the third argument, the authentication database: the database in which the MongoDB user is defined, for example `admin`.

If the connection string already contains credentials, the credentials returned by the authentication provider are not used. Don't hard-code credentials in your source code: read them from a secure configuration store. For more information, see the [Authentication](../authentication.md#usernamepassword-authentication) topic.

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


**Step 4** - Register the data source provider and the authentication provider. The Reveal server calls them only after they are registered.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

In `Program.cs`, add these lines to the `AddReveal` callback from [Installation](#installation), after `RegisterMongoDB()`. Don't add a second `AddReveal` call.

```csharp title="Program.cs"
// Inside the AddReveal callback, after builder.DataSources.RegisterMongoDB();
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

In Java, register the providers with `RevealServerBuilder`. Pass the server that `RevealServerBuilder` builds to `RevealEngineServlet`, as shown in [Installing the Server SDK](../install-server-sdk.md).

```java
new RevealServerBuilder()
    .setDataSourceProvider(new DataSourceProvider())
    .setAuthenticationProvider(new AuthenticationProvider())
    .build();
```

  </TabItem>
</Tabs>

:::info Get the Code

The source code to this sample can be found on [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/main/DataSources/MongoDB)

:::

## API Reference

<Tabs groupId="code" queryString>
<TabItem value="aspnet" label="ASP.NET" default>

* [RVMongoDBDataSource](https://help.revealbi.io/api/aspnet/latest/Reveal.Sdk.Data.MongoDB.RVMongoDBDataSource.html) - Represents a MongoDB data source
* [RVMongoDBDataSourceItem](https://help.revealbi.io/api/aspnet/latest/Reveal.Sdk.Data.MongoDB.RVMongoDBDataSourceItem.html) - Represents a MongoDB data source item

</TabItem>
<TabItem value="node" label="Node.js">

* [RVMongoDBDataSource](https://help.revealbi.io/api/javascript/latest/classes/rvmongodbdatasource.html) - Represents a MongoDB data source
* [RVMongoDBDataSourceItem](https://help.revealbi.io/api/javascript/latest/classes/rvmongodbdatasourceitem.html) - Represents a MongoDB data source item

</TabItem>
<TabItem value="java" label="Java">

* [RVMongoDBDataSource](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVMongoDBDataSource.html) - Represents a MongoDB data source
* [RVMongoDBDataSourceItem](https://help.revealbi.io/api/java/latest/io/revealbi/core/data/RVMongoDBDataSourceItem.html) - Represents a MongoDB data source item

</TabItem>
</Tabs>
