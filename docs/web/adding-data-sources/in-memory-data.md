import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Adding an In-Memory Data Source

:::danger breaking changes

Currently, the Reveal SDK is in the process of decoupling the data sources from the Reveal SDK core package. In order to ensure the project's continued functionality, you might be required to install additional packages into your project. Please see the [Supported Data Sources](web/datasources.md#supported-data-sources) topic for more information.

:::

The Reveal SDK allows you to create dashboards using data that has been generated at run-time. This data is usually backed by a business object, such as a POCO class in ASP.NET, that is used within the server application. This type of data is referred to as **in-memory data**.

:::info Java

In-memory data sources require Java SDK 2.3.0 or later.

:::

:::info Node.js

In-memory data sources require Node.js SDK 2.3.0 or later.

:::

There are three primary steps to add an application's in-memory data as a data source item in the Reveal SDK.

**Step 1** - In the server application, create a class that implements `IRVDataProvider`. This class will provide the actual in-memory data to be returned to the Reveal SDK. You'll want to check the dataset ID of the `RVInMemoryDataSourceItem` (`DatasetId` in ASP.NET, `datasetId` in Node.js, `getDatasetId()` in Java) to know what data to return.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Reveal.Sdk;
using Reveal.Sdk.Data;

public class ProductSales
{
    public string Product { get; set; } = string.Empty;
    public double Sales { get; set; }
}

public class MyInMemoryDataProvider: IRVDataProvider
{
    public Task<IRVInMemoryData> GetData(IRVUserContext userContext, RVInMemoryDataSourceItem dataSourceItem)
    {
        if (dataSourceItem.DatasetId == "MyDataSetId")
        {
            var data = new List<ProductSales>
            {
                new ProductSales { Product = "Laptop", Sales = 1200.5 },
                new ProductSales { Product = "Monitor", Sales = 340.0 }
            };
            return Task.FromResult<IRVInMemoryData>(new RVInMemoryData<ProductSales>(data));
        }
        else
        {
            throw new Exception("Invalid datasetId");
        }
    }
}
```

The `GetData` method returns a `Task<IRVInMemoryData>`. This example wraps its rows in `RVInMemoryData<ProductSales>`. `RVInMemoryData<T>` is the recommended implementation of `IRVInMemoryData` for most cases: pass your in-memory data, an `IEnumerable<T>`, to its constructor, where `T` is the class that represents a row. The columns are created from the public properties of `T` that have a supported type, such as `string`, `int`, `double` or `DateTime`.

  </TabItem>

  <TabItem value="node" label="Node.js">

In Node.js, the data provider is an async function instead of a class. In `main.js`, add it after the `var reveal = require('reveal-sdk-node');` line from [Installing the Server SDK](../install-server-sdk.md).

```js title="main.js"
const dataProvider = async (userContext, dataSourceItem) => {
    if (dataSourceItem.datasetId === "MyDataSetId") {
        return {
            schema: [
                { name: "Product", label: "Product", type: reveal.RVSchemaColumnType.Text },
                { name: "Sales", label: "Sales", type: reveal.RVSchemaColumnType.Number }
            ],
            data: [
                ["Laptop", 1200.5],
                ["Monitor", 340.0]
            ]
        };
    }
    throw new Error("Invalid datasetId");
};
```

The function returns an object that describes your data with two properties:

- `schema` lists one object for each field, with the field name, the label shown in Reveal and the type, an `RVSchemaColumnType` value such as `Text` or `Number`.
- `data` contains the rows. Each row lists its values in the same order as the schema columns: numbers for `Number` columns and strings for `Text` columns.

Throw an error for a dataset ID that the function doesn't handle. If the function returns `null`, the request also fails, with a generic "No data provided" error.

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

In Node.js, the data provider is an async function instead of a class. In `main.ts`, import `reveal` and the types that the examples on this page use, in place of `require('reveal-sdk-node')` from [Installing the Server SDK](../install-server-sdk.md), and add the function.

:::note

`reveal-sdk-node` is a CommonJS package, so this code requires a project that compiles to CommonJS. Don't set `"type": "module"` in `package.json`. In `tsconfig.json`, set `"module": "commonjs"`, `"esModuleInterop": true` and `"verbatimModuleSyntax": false`. The file that `npx tsc --init` creates turns `verbatimModuleSyntax` on.

:::

```ts title="main.ts"
import reveal, {
    IRVInMemoryData,
    IRVUserContext,
    RevealOptions,
    RVInMemoryDataSourceItem,
    RVSchemaColumnType
} from 'reveal-sdk-node';

const dataProvider = async (userContext: IRVUserContext | null, dataSourceItem: RVInMemoryDataSourceItem): Promise<IRVInMemoryData> => {
    if (dataSourceItem.datasetId === "MyDataSetId") {
        return {
            schema: [
                { name: "Product", label: "Product", type: RVSchemaColumnType.Text },
                { name: "Sales", label: "Sales", type: RVSchemaColumnType.Number }
            ],
            data: [
                ["Laptop", 1200.5],
                ["Monitor", 340.0]
            ]
        };
    }
    throw new Error("Invalid datasetId");
};
```

The function returns an object that describes your data with two properties:

- `schema` lists one object for each field, with the field name, the label shown in Reveal and the type, an `RVSchemaColumnType` value such as `Text` or `Number`.
- `data` contains the rows. Each row lists its values in the same order as the schema columns: numbers for `Number` columns and strings for `Text` columns.

Throw an error for a dataset ID that the function doesn't handle. If the function returns `null`, the request also fails, with a generic "No data provided" error.

  </TabItem>

  <TabItem value="java" label="Java">

```java
import io.revealbi.core.IRVUserContext;
import io.revealbi.core.data.IRVDataProvider;
import io.revealbi.core.data.IRVInMemoryData;
import io.revealbi.core.data.RVInMemoryDataSourceItem;
import io.revealbi.core.data.RVSchemaColumn;
import io.revealbi.core.data.RVSchemaColumnType;

import java.util.List;

public class MyInMemoryDataProvider implements IRVDataProvider {
    @Override
    public IRVInMemoryData getData(IRVUserContext userContext, RVInMemoryDataSourceItem dataSourceItem) {
        if ("MyDataSetId".equals(dataSourceItem.getDatasetId())) {
            return new IRVInMemoryData() {
                @Override
                public Iterable<RVSchemaColumn> getSchema() {
                    return List.of(
                        new RVSchemaColumn("Product", "Product", RVSchemaColumnType.TEXT),
                        new RVSchemaColumn("Sales", "Sales", RVSchemaColumnType.NUMBER));
                }

                @Override
                public Iterable<Iterable<Object>> getData() {
                    return List.of(
                        List.of("Laptop", 1200.5),
                        List.of("Monitor", 340.0));
                }
            };
        }
        throw new IllegalArgumentException("Invalid datasetId");
    }
}
```

The `getData` method returns an `IRVInMemoryData`, which describes your data with two methods:

- `getSchema` returns one `RVSchemaColumn` for each field, with the field name, the label shown in Reveal and the type, an `RVSchemaColumnType` value such as `TEXT` or `NUMBER`.
- `getData` returns the rows. Each row lists its values in the same order as the schema columns: numbers (for example `Double` or `Integer`) for `NUMBER` columns and strings for `TEXT` columns.

</TabItem>
</Tabs>

**Step 2** - Register the `IRVDataProvider` you just created with the server.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Update the `AddReveal` method in the `Program.cs` file to add the `IRVDataProvider` you just created to the `RevealSetupBuilder` using the `RevealSetupBuilder.AddDataProvider` method.

```cs
builder.Services.AddControllers().AddReveal( builder =>
{
    builder.AddDataProvider<MyInMemoryDataProvider>();
});
```

  </TabItem>

  <TabItem value="node" label="Node.js">

In `main.js`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](../install-server-sdk.md) with the following code, placed after the `dataProvider` function. Don't mount a second Reveal middleware on the same path.

```js title="main.js"
const revealOptions = {
    dataProvider: dataProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

In `main.ts`, replace the `app.use('/', reveal());` line that you added in [Installing the Server SDK](../install-server-sdk.md) with the following code, placed after the `dataProvider` function. Don't mount a second Reveal middleware on the same path.

```ts title="main.ts"
const revealOptions: RevealOptions = {
    dataProvider: dataProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

  <TabItem value="java" label="Java">

Pass the provider to `RevealServerBuilder.setDataProvider` in the `RevealServerBuilder` you use to create `RevealEngineServlet`, and import `io.revealbi.core.RevealServerBuilder`.

```java
new RevealServerBuilder()
    .setDataProvider(new MyInMemoryDataProvider())
    .build();
```

  </TabItem>
</Tabs>

**Step 3** - Create an `RVInMemoryDataSourceItem` in the `RevealView.onDataSourcesRequested` event.

Add an event handler to the `RevealView.onDataSourcesRequested`

First define a `<div>` tag with the `id` set to `revealView`.

```html
<div id="revealView" style="height: 920px; width: 100%;"></div>
```

Then in the event handler, create a new instance of the `RVInMemoryDataSourceItem` object and provide a unique name/ID as a parameter. This ID is used in the `IRVDataProvider` to indicate which data source is requesting the data.

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {

    var inMemoryDataSourceItem = new RVInMemoryDataSourceItem("MyDataSetId");
    inMemoryDataSourceItem.title = "My Data";

    callback(new RevealDataSources([], [inMemoryDataSourceItem], true));
};
```

:::caution

Calling the `RevealSdkSettings.setBaseUrl` is required when the server is running on a different URL than the client application. If both the server application and the client application are running on the same URL, this method is not required. This method only needs to be called once.

:::

## Example: Implement In-Memory Data Source

:::info Node.js

This example uses an ASP.NET server. In Node.js, the client code is the same, and the `dataProvider` function from **Step 1** returns the sales data when the client requests the `SalesRecords` dataset ID. Add a branch for that ID before the `throw` statement, and register the function as shown in **Step 2**.

`RVInMemoryData<Sale>` creates one column for each public property of `Sale`, so declare the same seven columns in `schema`: `Number` for `AmountOfSale`, `NumberOfUnits` and `UnitPrice`, `Text` for `City`, `ProductName` and `SalesPerson`, and `DateTime` for `Date`, with JavaScript `Date` values. Return one row for each sale, with the values in schema order.

:::

:::info Java

This example uses an ASP.NET server. In Java, the client code is the same, and the provider from **Step 1** returns the sales data when the client requests the `SalesRecords` dataset ID. Add this branch to the `getData` method of `MyInMemoryDataProvider`, before the `throw` statement, and import `java.time.LocalDateTime`. Register the provider as shown in **Step 2**.

```java
if ("SalesRecords".equals(dataSourceItem.getDatasetId())) {
    return new IRVInMemoryData() {
        @Override
        public Iterable<RVSchemaColumn> getSchema() {
            return List.of(
                new RVSchemaColumn("AmountOfSale", "AmountOfSale", RVSchemaColumnType.NUMBER),
                new RVSchemaColumn("City", "City", RVSchemaColumnType.TEXT),
                new RVSchemaColumn("Date", "Date", RVSchemaColumnType.DATE_TIME),
                new RVSchemaColumn("NumberOfUnits", "NumberOfUnits", RVSchemaColumnType.NUMBER),
                new RVSchemaColumn("ProductName", "ProductName", RVSchemaColumnType.TEXT),
                new RVSchemaColumn("SalesPerson", "SalesPerson", RVSchemaColumnType.TEXT),
                new RVSchemaColumn("UnitPrice", "UnitPrice", RVSchemaColumnType.NUMBER));
        }

        @Override
        public Iterable<Iterable<Object>> getData() {
            return List.of(
                List.of(1250, "Tokyo", LocalDateTime.of(2019, 3, 14, 0, 0), 5, "Apple", "Ellen Adams", 250.0),
                List.of(1230, "Seoul", LocalDateTime.of(2018, 11, 2, 0, 0), 3, "Banana", "William Fox", 410.75));
        }
    };
}
```

`RVInMemoryData<Sale>` creates one column for each public property of `Sale`, so the Java schema declares the same seven columns: `NUMBER` for `AmountOfSale`, `NumberOfUnits` and `UnitPrice`, `TEXT` for `City`, `ProductName` and `SalesPerson`, and `DATE_TIME` for `Date`, with `LocalDateTime` values. Return one row for each sale, with the values in schema order. These columns are the fields you work with when you create a visualization from the **Sales Records** data source.

:::

### Create the Business Objects

In the ASP.NET Web API server application create 3 business objects; A `Product`, `Seller`, and a `Sale` object.  These objects will be used to hold the data that will be represented in our dashboards.

```cs
public class Product
{
    public string Name { get; set; } = string.Empty;
    public double UnitPrice { get; set; }
}

public class Seller
{
    public string Name { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
}

public class Sale
{
    internal Product Product { get; set; } = new Product();

    internal Seller Seller { get; set; } = new Seller();

    public string SalesPerson
    {
        get { return Seller.Name; }
        set { Seller.Name = value; }
    }

    public DateTime Date { get; set; }

    public string City
    {
        get { return Seller.City; }
        set { Seller.City = value; }
    }

    public string ProductName
    {
        get { return Product.Name; }
        set { Product.Name = value; }
    }

    internal double Value { get; set; }

    internal string Quarter { get; set; } = string.Empty;

    public int NumberOfUnits { get; set; }

    public double UnitPrice
    {
        get { return Product.UnitPrice; }
        set { Product.UnitPrice = value; }
    }

    public int AmountOfSale
    {
        get { return (int)UnitPrice * NumberOfUnits; }
        set { Product.UnitPrice = value / NumberOfUnits; }
    }
}
```

### Generate the In-Memory Data

Next, we need to generate some data that will be used to build our Reveal Dashboards. For this, we will create a helper class called `SalesDataGenerator` that will generate some random data for use in our dashboards.

```cs
public class SalesDataGenerator
{
    private static string[] _products = new string[4] { "Apple", "Grape", "Orange", "Banana" };
    private static string[] _sellerNames = new string[8] { "Ellen Adams", "Lisa Andrews", "William Fox", "Walter Harp", "Jessica Oxley", "Misty Shock", "Chris Meyer", "Jay Calvin" };
    private static string[] _cities = new string[6] { "Tokyo", "Shanghai", "Beijing", "Singapore", "New York", "Seoul" };
    private static readonly Random Random = new Random();
    public static List<Sale> GenerateSales(int numberOfSales)
    {
        List<Sale> sales = new List<Sale>();

        for (double i = 0; i < numberOfSales; i++)
        {
            Sale sale = new Sale
            {
                Quarter = "Q " + i,
                Value = GetRandomPrice(),
                Date = GetRandomDate(),
                Product = GerRandomProduct(),
                NumberOfUnits = GetRandomNumUnits(),
                Seller = GetRandomSeller()
            };
            sales.Add(sale);
        }
        return sales;
    }

    private static Seller GetRandomSeller()
    {
        return new Seller
        {
            City = GetRandomCity(),
            Name = GetRandomSellerName()
        };
    }

    private static string GetRandomSellerName()
    {
        Random a = new Random(Random.Next());
        int length = _sellerNames.Length;
        int RandomMaxLength = a.Next(length) % 2 == 0 ? a.Next(length) : length;
        return _sellerNames[a.Next(RandomMaxLength)];
    }

    private static string GetRandomCity()
    {
        Random a = new Random(Random.Next());
        int length = _cities.Length;
        int RandomMaxLength = a.Next(length) % 2 == 0 ? a.Next(length) : length;
        return _cities[a.Next(RandomMaxLength)];
    }

    private static int GetRandomNumUnits()
    {
        Random a = new Random(Random.Next());
        return a.Next(1, 100);
    }

    private static Product GerRandomProduct()
    {
        return new Product
        {
            Name = GetRandomProductName(),
            UnitPrice = GetRandomPrice()
        };
    }

    private static double GetRandomPrice()
    {
        Random a = new Random(Random.Next());
        return a.NextDouble() * 1000;
    }

    private static string GetRandomProductName()
    {
        Random a = new Random(Random.Next());
        int length = _products.Length;
        int RandomMaxLength = a.Next(length) % 2 == 0 ? a.Next(length) : length;
        return _products[a.Next(RandomMaxLength)];
    }

    private static DateTime GetRandomDate()
    {
        Random a = new Random(Random.Next());
        int day = a.Next(1, 28);
        int month = a.Next(1, 13);
        int year = a.Next(2016, 2020);

        return new DateTime(year, month, day);
    }
}
```

### Create the Data Provider

Now that we have created the data that will be used in our dashboards, the next step is to make that data available to the Reveal SDK. To do this, we need to create a new class that implements the `IRVDataProvider`.  This interface is used specifically for in-memory data implementations within the Reveal SDK.

Let's create a new class called `MyInMemoryDataProvider` and implement the `IRVDataProvider` interface. Notice that we have defined a variable named `_salesInMemoryData` that is using the `SalesDataGenerator` to generate 10,000 data records.

```cs
public class MyInMemoryDataProvider: IRVDataProvider
{
    RVInMemoryData<Sale> _salesInMemoryData = new RVInMemoryData<Sale>(SalesDataGenerator.GenerateSales(10000));

    public Task<IRVInMemoryData> GetData(IRVUserContext userContext, RVInMemoryDataSourceItem dataSourceItem)
    {
        if (dataSourceItem.DatasetId == "SalesRecords")
        {
            return Task.FromResult<IRVInMemoryData>(_salesInMemoryData);
        }
        else
        {
            throw new Exception("Invalid datasetId");
        }
    }
}
```

As you can see, in the `GetData` method, we are checking the `DatasetId` for a specific value. If this id matches our `SalesRecords` data source item, then we will then use the in-memory business object collection that is stored in the `_salesInMemoryData` variable as the data source for the dashboard.

Now that we have our data and our data provider, we need to update the `AddReveal` method in the `Program.cs` file to add the `IRVDataProvider` we just created to the `RevealSetupBuilder` using the `RevealSetupBuilder.AddDataProvider` method.

```cs
builder.Services.AddControllers().AddReveal( builder =>
{
    builder.AddDataProvider<MyInMemoryDataProvider>();
});
```

Now you may be asking, "Where does the `DatasetId` value come from?". This happens in the next step when we create the data source item.

### Handle the onDataSourcesRequested Event

The next step is to add an event handler to the `RevealView.onDataSourcesRequested` event.

First define a `<div>` tag with the `id` set to `revealView`.

```html
<div id="revealView" style="height: 920px; width: 100%;"></div>
```

Now, initialize the `revealView` and handle the `RevealView.onDataSourcesRequested` event. In this example, we are creating a new `RVInMemoryDataSourceItem` with the `id` of **SalesRecords** and the `title` set to **Sales Records**.

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {

    var inMemoryDSI = new RVInMemoryDataSourceItem("SalesRecords");
    inMemoryDSI.title = "Sales Records";

    callback(new RevealDataSources([], [inMemoryDSI], true));
};
```

:::info Get the Code

The source code to this sample can be found on [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/main/DataSources/InMemory).

:::