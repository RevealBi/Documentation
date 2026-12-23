import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# インメモリ データ ソースの追加

:::danger 重大な変更

現在、Reveal SDK は、Reveal SDK core パッケージからデータ ソースを分離する過程にあります。プロジェクトの継続的な機能を確保するために、プロジェクトに追加のパッケージをインストールすることが必要になる場合があります。詳細については、[サポートされるデータ ソース](web/datasources.md#サポートされるデータ-ソース) トピックを参照してください。

:::

Reveal SDK を使用すると、実行時に生成されたデータを使用してダッシュボードを作成できます。このデータは通常、サーバー アプリケーション内で使用されるビジネス オブジェクト (ASP.NET の POCO クラスなど) によってサポートされます。このタイプのデータは、**インメモリ データ**と呼ばれます。

:::info Java

インメモリ データ ソースを使用するには、Java SDK 2.3.0 以降が必要です。

:::

:::info Node.js

インメモリ データ ソースを使用するには、Node.js SDK 2.3.0 以降が必要です。

:::

アプリケーションのインメモリ データを Reveal SDK のデータ ソース項目として追加するには、主に 3 つの手順があります。

**手順 1** - サーバー アプリケーションで、`IRVDataProvider` を実装するクラスを作成します。このクラスは、Reveal SDK に返される実際のインメモリ データを提供します。`RVInMemoryDataSourceItem` のデータセット ID (ASP.NET では `DatasetId`、Node.js では `datasetId`、Java では `getDatasetId()`) をチェックして、返すデータを確認する必要があります。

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

`GetData` メソッドは、`Task<IRVInMemoryData>` を返します。この例では、行を `RVInMemoryData<ProductSales>` でラップします。`RVInMemoryData<T>` は、ほとんどの場合に推奨される `IRVInMemoryData` の実装です。`T` は行を表すクラスで、インメモリ データ (`IEnumerable<T>`) をコンストラクターに渡します。列は、`T` の public プロパティのうち、`string`、`int`、`double`、`DateTime` などサポートされている型のものから作成されます。

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js では、データ プロバイダーはクラスではなく非同期関数です。`main.js` で、「[Server SDK のインストール](../install-server-sdk.md)」の `var reveal = require('reveal-sdk-node');` 行の後に、この関数を追加します。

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

この関数は、次の 2 つのプロパティでデータを表すオブジェクトを返します。

- `schema` には、フィールドごとに 1 つのオブジェクトを指定します。各オブジェクトには、フィールド名、Reveal に表示されるラベル、および型 (`Text` や `Number` などの `RVSchemaColumnType` 値) を指定します。
- `data` には行を指定します。各行には、スキーマ列と同じ順序で値を指定します。`Number` 列には数値、`Text` 列には文字列を使用します。

関数が処理しないデータセット ID に対しては、エラーをスローします。関数が `null` を返した場合も要求は失敗し、汎用的な "No data provided" エラーになります。

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

Node.js では、データ プロバイダーはクラスではなく非同期関数です。`main.ts` で、「[Server SDK のインストール](../install-server-sdk.md)」の `require('reveal-sdk-node')` の代わりに、`reveal` とこのページの例で使用する型をインポートし、この関数を追加します。

:::note

`reveal-sdk-node` は CommonJS パッケージのため、このコードには CommonJS にコンパイルするプロジェクトが必要です。`package.json` に `"type": "module"` を設定しないでください。`tsconfig.json` では、`"module": "commonjs"`、`"esModuleInterop": true`、`"verbatimModuleSyntax": false` を設定します。`npx tsc --init` で作成されるファイルでは、`verbatimModuleSyntax` が有効になっています。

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

この関数は、次の 2 つのプロパティでデータを表すオブジェクトを返します。

- `schema` には、フィールドごとに 1 つのオブジェクトを指定します。各オブジェクトには、フィールド名、Reveal に表示されるラベル、および型 (`Text` や `Number` などの `RVSchemaColumnType` 値) を指定します。
- `data` には行を指定します。各行には、スキーマ列と同じ順序で値を指定します。`Number` 列には数値、`Text` 列には文字列を使用します。

関数が処理しないデータセット ID に対しては、エラーをスローします。関数が `null` を返した場合も要求は失敗し、汎用的な "No data provided" エラーになります。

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

`getData` メソッドは `IRVInMemoryData` を返します。`IRVInMemoryData` は、次の 2 つのメソッドでデータを表します。

- `getSchema` は、フィールドごとに 1 つの `RVSchemaColumn` を返します。`RVSchemaColumn` には、フィールド名、Reveal に表示されるラベル、および型 (`TEXT` や `NUMBER` などの `RVSchemaColumnType` 値) を指定します。
- `getData` は行を返します。各行には、スキーマ列と同じ順序で値を指定します。`NUMBER` 列には数値 (`Double` や `Integer` など)、`TEXT` 列には文字列を使用します。

</TabItem>
</Tabs>

**手順 2** - 作成した `IRVDataProvider` をサーバーに登録します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

`RevealSetupBuilder.AddDataProvider` メソッドを使用して、作成した `IRVDataProvider` を `RevealSetupBuilder` に追加するよう、`Program.cs` ファイル の `AddReveal` メソッドを更新します。

```cs
builder.Services.AddControllers().AddReveal( builder =>
{
    builder.AddDataProvider<MyInMemoryDataProvider>();
});
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`main.js` で、「[Server SDK のインストール](../install-server-sdk.md)」で追加した `app.use('/', reveal());` 行を、`dataProvider` 関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

```js title="main.js"
const revealOptions = {
    dataProvider: dataProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>
  <TabItem value="node-ts" label="Node.js - TS">

`main.ts` で、「[Server SDK のインストール](../install-server-sdk.md)」で追加した `app.use('/', reveal());` 行を、`dataProvider` 関数の後に配置した次のコードに置き換えます。同じパスに Reveal ミドルウェアを 2 つマウントしないでください。

```ts title="main.ts"
const revealOptions: RevealOptions = {
    dataProvider: dataProvider
};

app.use('/', reveal(revealOptions));
```

  </TabItem>

  <TabItem value="java" label="Java">

`RevealEngineServlet` の作成に使用する `RevealServerBuilder` で、`RevealServerBuilder.setDataProvider` にプロバイダーを渡し、`io.revealbi.core.RevealServerBuilder` をインポートします。

```java
new RevealServerBuilder()
    .setDataProvider(new MyInMemoryDataProvider())
    .build();
```

  </TabItem>
</Tabs>

**手順 3** - `RevealView.onDataSourcesRequested` イベント内で `RVInMemoryDataSourceItem` を作成します。

`RevealView.onDataSourcesRequested` にイベント ハンドラーを追加します。

まず、`id` を `revealView` に設定した `<div>` タグを定義します。

```html
<div id="revealView" style="height: 920px; width: 100%;"></div>
```

次に、イベント ハンドラーで、`RVInMemoryDataSourceItem` オブジェクトの新しいインスタンスを作成し、パラメーターとして一意の名前 / ID を指定します。この ID は、`IRVDataProvider` で、要求しているデータはどのデータ ソースかを示すために使用されます。

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {

    var inMemoryDataSourceItem = new RVInMemoryDataSourceItem("MyDataSetId");
    inMemoryDataSourceItem.title = "My Data";

    callback(new RevealDataSources([], [inMemoryDataSourceItem], true));
};
```

:::caution

サーバーがクライアント アプリケーションとは異なる URL で実行されている場合は、`RevealSdkSettings.setBaseUrl` を呼び出す必要があります。サーバー アプリケーションとクライアント アプリケーションの両方が同じ URL で実行されている場合、このメソッドは必要ありません。このメソッドを呼び出す必要があるのは 1 回だけです。

:::

## 例: インメモリ データ ソースの実装

:::info Node.js

この例では ASP.NET サーバーを使用しています。Node.js でもクライアント コードは同じで、クライアントが `SalesRecords` データセット ID を要求したときに、**手順 1** の `dataProvider` 関数が売上データを返します。`throw` ステートメントの前にこの ID の分岐を追加し、関数を**手順 2** のように登録します。

`RVInMemoryData<Sale>` は `Sale` の public プロパティごとに 1 つの列を作成するため、`schema` でも同じ 7 つの列を宣言します。`AmountOfSale`、`NumberOfUnits`、`UnitPrice` は `Number`、`City`、`ProductName`、`SalesPerson` は `Text`、`Date` は `DateTime` で、値には JavaScript の `Date` を使用します。売上ごとに 1 行を返し、値はスキーマの順序で並べます。

:::

:::info Java

この例では ASP.NET サーバーを使用しています。Java でもクライアント コードは同じで、クライアントが `SalesRecords` データセット ID を要求したときに、**手順 1** のプロバイダーが売上データを返します。`MyInMemoryDataProvider` の `getData` メソッドで、`throw` ステートメントの前にこの分岐を追加し、`java.time.LocalDateTime` をインポートします。プロバイダーは**手順 2** のように登録します。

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

`RVInMemoryData<Sale>` は `Sale` の public プロパティごとに 1 つの列を作成するため、Java のスキーマでも同じ 7 つの列を宣言します。`AmountOfSale`、`NumberOfUnits`、`UnitPrice` は `NUMBER`、`City`、`ProductName`、`SalesPerson` は `TEXT`、`Date` は `DATE_TIME` で、値には `LocalDateTime` を使用します。売上ごとに 1 行を返し、値はスキーマの順序で並べます。これらの列は、**Sales Records** データ ソースから表示形式を作成するときに使用するフィールドになります。

:::

### ビジネス オブジェクトの作成

ASP.NET Web API サーバー アプリケーションで、`Product`、`Seller`、および `Sale` の 3 つのビジネス オブジェクトを作成します。これらのオブジェクトは、ダッシュボードに表示されるデータを保持するために使用されます。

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

### インメモリ データの生成

次に、Reveal ダッシュボードの構築に使用されるデータを生成する必要があります。このために、ダッシュボードで使用するランダム データを生成する `SalesDataGenerator` というヘルパー クラスを作成します。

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

### データ プロバイダーの作成

ダッシュボードで使用するデータを作成したので、次の手順は、そのデータを Reveal SDK で利用できるようにすることです。これを行うには、`IRVDataProvider` を実装する新しいクラスを作成する必要があります。このインターフェイスは、Reveal SDK 内のインメモリ データの実装に特に使用されます。

`MyInMemoryDataProvider` という新しいクラスを作成し、`IRVDataProvider` インターフェイスを実装しましょう。`_salesInMemoryData` という名前の変数を定義し、`SalesDataGenerator` を使用して生成した 10,000 個のデータ レコードを参照していることに注意してください。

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

ご覧のとおり、`GetData` メソッドでは、`DatasetId` で特定の値をチェックしています。この ID が `SalesRecords` データ ソース項目と一致する場合、ダッシュボードのデータ ソースとして `_salesInMemoryData` 変数に格納されているインメモリ ビジネス オブジェクト コレクションを使用します。

データとデータ プロバイダーができたので、`RevealSetupBuilder.AddDataProvider` メソッドを使用して、作成した `IRVDataProvider` を `RevealSetupBuilder` に追加するよう、`Program.cs` ファイルの `AddReveal` メソッドを更新する必要があります。

```cs
builder.Services.AddControllers().AddReveal( builder =>
{
    builder.AddDataProvider<MyInMemoryDataProvider>();
});
```

ここで、`DatasetId` 値について疑問に思われるかもしれません。これは、次の手順でデータ ソース項目を作成するときに発生します。

### onDataSourcesRequested イベントの処理

次の手順は、`RevealView.onDataSourcesRequested` イベントにイベント ハンドラーを追加することです。

まず、`id` を `revealView` に設定した `<div>` タグを定義します。

```html
<div id="revealView" style="height: 920px; width: 100%;"></div>
```

ここで、`revealView` を初期化し、`RevealView.onDataSourcesRequested` イベントを処理します。この例では、**SalesRecords** の `id` と **SalesRecords** に設定された `title` で新しい `RVInMemoryDataSourceItem` を作成しています。

```js
const revealView = new RevealView("#revealView");
revealView.onDataSourcesRequested = (callback) => {

    var inMemoryDSI = new RVInMemoryDataSourceItem("SalesRecords");
    inMemoryDSI.title = "Sales Records";

    callback(new RevealDataSources([], [inMemoryDSI], true));
};
```

:::info コードの取得

このサンプルのソース コードは [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/main/DataSources/InMemory) にあります。

:::