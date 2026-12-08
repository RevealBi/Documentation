---
sidebar_label: メタデータカタログ
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# メタデータカタログ

**メタデータカタログ**は、Reveal SDK AI で利用可能なデータソースの中心的な定義です。AI に対して、どのようなデータ接続が存在し、各接続がどのプロバイダーを使用し、オプションでそのデータベース、テーブル、フィールドを記述します。**チャット**と**メタデータサービス**の両機能は、データの全体像を理解するためにカタログに依存しています。

## 仕組み {#how-it-works}

メタデータシステムには、3つの異なる責務があります:

| 関心事 | 目的 |
|---------|---------|
| **メタデータカタログ** | どのデータソースが存在し、どのような構造になっているか |
| **メタデータマネージャー** | 生成されたメタデータファイルがディスク上のどこに書き込まれるか |
| **メタデータサービス** | メタデータ生成がいつ実行されるか（起動時、スケジュール） |

設定が必要なのは**カタログ**のみです。マネージャーとサービスには適切なデフォルト値があり、設定は任意です。

---

## カタログスキーマ {#catalog-schema}

カタログは `Datasources` 配列を持つ JSON オブジェクトです。各エントリは、プロバイダーとオプションのスキーマ詳細を含むデータソースを定義します。

### 最小限の例 {#minimal-example}

最低限、各データソースには `Id` と `Provider` が必要です:

```json
{
  "Datasources": [
    {
      "Id": "MyDatabase",
      "Provider": "SQLServer"
    }
  ]
}
```

### 完全なスキーマ {#full-schema}

```json
{
  "Datasources": [
    {
      "Id": "MyDatabase",
      "Provider": "SQLServer",
      "Databases": [
        {
          "Name": "Northwind",
          "DiscoveryMode": "Default",
          "Tables": [
            {
              "Name": "dbo.Orders",
              "Description": "Customer purchase orders",
              "Fields": [
                {
                  "Name": "OrderDate",
                  "Alias": "Order Date",
                  "Description": "Date the order was placed"
                },
                {
                  "Name": "FreightTax",
                  "Description": "Calculated tax on freight charges",
                  "Expression": "[Freight] * 1.1",
                  "ExpressionType": "CalculatedField",
                  "DataType": "Number"
                },
                {
                  "Name": "FreightAvg",
                  "Description": "Average freight",
                  "Expression": "average([Freight])",
                  "ExpressionType": "PostCalculatedField",
                  "DataType": "Number"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

### スキーマリファレンス {#schema-reference}

#### データソース {#datasource}

| プロパティ | 型 | 必須 | 説明 |
|----------|------|----------|-------------|
| `Id` | string | はい | データソースの一意の識別子。API リクエストで `datasourceId` として使用されます。 |
| `Provider` | string | はい | データプロバイダーの種類（以下の[プロバイダータイプ](#provider-types)を参照） |
| `Databases` | array | いいえ | このデータソースで利用可能なデータベーススキーマのリスト |

#### データベース {#database}

| プロパティ | 型 | 必須 | 説明 |
|----------|------|----------|-------------|
| `Name` | string | はい | データベースの名前 |
| `DiscoveryMode` | string | いいえ | `"Default"`（すべてのテーブルを検出）または `"Restricted"`（リストされたテーブルのみ）。デフォルトは `"Default"` です。[テーブルとフィールドの制限](#restricting-tables-and-fields)を参照してください。 |
| `Tables` | array | いいえ | このデータベース内のテーブルスキーマのリスト |

#### テーブル {#table}

| プロパティ | 型 | 必須 | 説明 |
|----------|------|----------|-------------|
| `Name` | string | はい | 完全修飾テーブル名（例: `"dbo.Orders"`） |
| `Description` | string | いいえ | 人間が読める説明。テーブルの内容を AI が理解するのに役立ちます。 |
| `DiscoveryMode` | string | いいえ | `"Default"`（AI はすべてのフィールドを参照）または `"Restricted"`（AI はリストされたフィールドのみを参照）。デフォルトは `"Default"` です。[テーブルとフィールドの制限](#restricting-tables-and-fields)を参照してください。 |
| `Fields` | array | いいえ | このテーブル内のフィールドスキーマのリスト |

#### フィールド {#field}

| プロパティ | 型 | 必須 | 説明 |
|----------|------|----------|-------------|
| `Name` | string | はい | データベース内の実際のカラム名 |
| `Alias` | string | いいえ | フィールドの表示エイリアス（例: `"OrderDate"` に対して `"Order Date"`） |
| `Description` | string | いいえ | 人間が読める説明。フィールドが何を表しているかを AI が理解するのに役立ちます。 |
| `Expression` | string | いいえ | ダッシュボードでこのフィールドを使用するときに実行する計算。テーブル内の既存のフィールドを参照できます。この値を設定すると、このフィールドは AI が選択できる定義済みの計算フィールドになります。`Name` は一意である（テーブル内の既存のフィールドと重複しない）必要があります。AI に表示されるのはフィールドの名前、データ型、`Description` であり、式は表示されません。AI がこのフィールドを使用すべき場面を判断できるよう、フィールドが保持する内容（テキスト フィールドの場合は、取り得る値）を記述してください。 |
| `ExpressionType` | string | `Expression` を設定した場合は必須 | この式に対して作成される計算フィールドの種類: `"CalculatedField"`（事前計算値の場合）または `"PostCalculatedField"`（事後計算値の場合）。 |
| `DataType` | string | `Expression` を設定した場合は必須 | このフィールドに定義された `Expression` の戻り値のデータ型。指定できる値: `"String"`、`"Number"`、`"Percentage"`、`"Currency"`、`"Date"`、`"DateTime"`、`"Time"`。 |

### テーブルとフィールドの制限 {#restricting-tables-and-fields}

デフォルトでは、AI はデータベース内のすべてのテーブルと、テーブル内のすべてのフィールドを参照できます。AI が参照できる範囲を制限するには、`DiscoveryMode` を使用します:

- **データベース**で `"Restricted"` を指定すると、AI は `Tables` にリストされたテーブルのみを参照します。
- **テーブル**で `"Restricted"` を指定すると、AI は `Fields` にリストされたフィールドのみを参照します。

この 2 つの設定は互いに独立しています。データベースが `"Restricted"` と `"Default"` のどちらであっても、テーブルはそのフィールドを制限できます。

```json
{
  "Datasources": [
    {
      "Id": "NorthwindDB",
      "Provider": "SQLServer",
      "Databases": [
        {
          "Name": "Northwind",
          "DiscoveryMode": "Restricted",
          "Tables": [
            { "Name": "dbo.Orders" },
            {
              "Name": "dbo.Employees",
              "DiscoveryMode": "Restricted",
              "Fields": [
                { "Name": "EmployeeID" },
                { "Name": "FirstName" },
                { "Name": "LastName" },
                { "Name": "Title", "Description": "Job title" }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

この例では、AI は `dbo.Orders` テーブルと `dbo.Employees` テーブルのみを参照します。`dbo.Orders` はすべてのフィールドを参照しますが、`dbo.Employees` は 4 つのフィールドのみを参照します。`BirthDate`、`HomePhone`、`Address` などのカラムは AI に説明されないため、ユーザーが名前を指定して要求しても、AI はそれらをダッシュボードで使用できません。

次の点に注意してください:

- **フィールドをリストするだけでは制限されません。** `"Default"` モードでは、`Fields` は説明、エイリアス、計算フィールドを追加するだけで、その他のフィールドはすべて参照可能なままです。リストしないフィールドを非表示にするには、テーブルに `"DiscoveryMode": "Restricted"` を設定します。
- **制限されたテーブルには `Fields` リストが必要です。** `Fields` のない `"Restricted"` テーブルは、`Tables` のない `"Restricted"` データベースと同様に、何も制限しません。空のリスト（`"Fields": []`）を指定すると、すべてのカラムが非表示になります。
- **計算フィールドは非表示のカラムを使用できます。** `Expression` で定義されたフィールドは、常に AI が使用できます。計算フィールド（`"ExpressionType": "CalculatedField"`）は、`Salary` をリストから除外したうえでの `[Salary] / 12` のように、非表示のカラムを使用できます。生成されたダッシュボードは計算のために非表示のカラムをクエリしますが、AI がそのカラムを認識することはありません。計算フィールドの式は AI に表示されないため、カラムの名前も非表示のままです。事後計算フィールド（`"PostCalculatedField"`）はウィジェットの値に対して動作するため、リストされたフィールドのみを使用できます。
- **独自の説明はそのまま使用されます。** カタログのテーブルとフィールドの説明は、そのまま AI に表示されます。説明の中で非表示のカラムに言及しないでください。
- **名前は大文字と小文字の違いを除いて完全に一致する必要があります。** `"title"` は `Title` カラムに一致しますが、テーブル名には `"dbo.Employees"` のようにスキーマを含める必要があります。データソースのメタデータを生成した後は、サーバー ログを確認してください。どのテーブルにも一致しなかった制限付きテーブル（そのフィールドは参照可能なままになります）、どのカラムにも一致しなかったリスト済みのフィールド、および計算フィールドが使用しているがどのカラムにも一致しないカラムについて、それぞれ警告が記録されます。
- **これは AI が参照できる範囲を制御するもので、データへのアクセスを制御するものではありません。** Reveal でダッシュボードを編集するユーザーは、引き続きデータソースのカラムを参照できます。

#### キューブ {#cubes}

キューブ プロバイダー（`SSAS` や `SSASHTTP` など）では、`Databases` の各エントリはカタログ、`Tables` の各エントリはキューブを表します。カタログで `"Restricted"` を指定すると、AI はリストされたキューブのみを参照します。キューブで `"Restricted"` を指定すると、AI はリストされたメジャー、ディメンション、階層のみを参照します。これらは一意の名前で指定します:

```json
{
  "Datasources": [
    {
      "Id": "AdventureWorksCube",
      "Provider": "SSASHTTP",
      "Databases": [
        {
          "Name": "Adventure Works DW 2008R2",
          "DiscoveryMode": "Restricted",
          "Tables": [
            {
              "Name": "Finance",
              "DiscoveryMode": "Restricted",
              "Fields": [
                { "Name": "[Measures].[Amount]" },
                { "Name": "[Account].[Accounts]" },
                { "Name": "[Date]" }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

階層は一部だけを使用することができないため、キューブは次のようにまとまった単位で制限されます:

| リストする項目 | AI が参照する範囲 |
|----------|-------------|
| メジャー（`[Measures].[Amount]`） | そのメジャー |
| ディメンション（`[Date]`） | そのディメンションと、そのすべての階層、レベル、セット |
| 階層（`[Account].[Accounts]`） | ディメンション内のその階層と、そのレベルとセット |
| レベルまたはセット | それ単体では何も参照しません。代わりにその階層またはディメンションをリストしてください。 |

この例では、AI は `Amount` メジャー、`Account` ディメンションの `Accounts` 階層、および `Date` ディメンションのすべてを参照します。`Department` や `Scenario` など、キューブのその他のメジャーとディメンションは非表示になります。

#### 変更の適用 {#applying-a-change}

`DiscoveryMode` はメタデータの生成時に適用されます。すでに生成されたメタデータは、再度生成されるまで以前のテーブルとフィールドを保持します。制限を変更した後は、[メタデータ生成エンドポイント](metadata-generation.md)でデータソースを再生成してください。データソース全体をターゲットにし、`forceRegeneration` を指定します。

```json
{
  "targets": [ { "datasourceId": "NorthwindDB" } ],
  "forceRegeneration": true
}
```

データソースのメタデータは削除されてから新しい制限で再構築され、生成済みメタデータで編集した説明も失われます（カタログの `Description` の値はそのまま残ります）。テーブルのフィールド リストだけを変更した場合は、代わりにそのテーブルだけをターゲットにして `forceRegeneration` を指定することもできます。その場合、データソースの残りの部分はメタデータをそのまま保持します。データベースの制限によって非表示になったテーブルは、データソース全体を再生成した場合にのみ削除されます。詳細は[ターゲットの生成方法](metadata-generation.md#how-targets-are-generated)を参照してください。

### プロバイダータイプ {#provider-types}

一般的なプロバイダー値:

| プロバイダー | 説明 |
|----------|-------------|
| `Cube` | キューブ |
| `SQLServer` | Microsoft SQL Server |
| `SQLite` | SQLite |
| `PostgreSQL` | PostgreSQL |
| `MySQL` | MySQL |
| `Oracle` | Oracle（サービス名） |
| `OracleSID` | Oracle（SID） |
| `SSAS` | SQL Server Analysis Services |
| `SSASHTTP` | SQL Server Analysis Services（HTTP） |
| `Snowflake` | Snowflake |
| `BigQuery` | Google BigQuery |
| `AmazonAthena` | Amazon Athena |
| `AmazonRedshift` | Amazon Redshift |
| `MongoDB` | MongoDB |
| `WebService` | Web サービス / REST API / Excel ファイル |

メタデータカタログでは、上記のプロバイダー名を正確に使用してください。

---

## カタログソース {#catalog-sources}

カタログは、ディスク上の JSON ファイルから読み込むか、完全なカスタムプロバイダー（例: データベースバックエンド）から読み込むことができます。

### オプション 1: ディスク上の JSON ファイル {#option-1-json-file-on-disk}

カタログを独立した JSON ファイルに保存します。これは最もシンプルなアプローチで、データソース定義をアプリケーション設定とは別に管理したい場合、環境間で共有したい場合、または CI/CD パイプラインから生成したい場合に便利です。

**1. カタログファイルの作成:**

```json title="config/catalog.json"
{
  "Datasources": [
    {
      "Id": "NorthwindDB",
      "Provider": "SQLServer",
      "Databases": [
        {
          "Name": "Northwind",
          "DiscoveryMode": "Restricted",
          "Tables": [
            { "Name": "dbo.Orders", "Description": "Customer purchase orders" },
            { "Name": "dbo.Customers", "Description": "Customer contact information" },
            { "Name": "dbo.Products", "Description": "Product catalog" }
          ]
        }
      ]
    }
  ]
}
```

**2. ビルダーでファイルを指定:**

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddOpenAI();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

AI プラグインの `metadataCatalogFile` オプションでカタログのパスを渡します:

```javascript title="server.js"
const path = require('path');

revealAI.withOptions({
    defaultProvider: 'openai',
    settings: aiSettings,
    metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json')
});
```

  </TabItem>

  <TabItem value="java" label="Java">

カタログのパスを `RevealAIPluginOptions` の 2 番目の引数として渡します:

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
        Path.of("src", "main", "resources", "Reveal", "Metadata", "catalog.json")
                .toAbsolutePath().normalize().toString(),
        null,
        null,
        Map.of("settings", aiSettings));
```

  </TabItem>
</Tabs>

絶対パスと相対パスの両方がサポートされています。相対パスはアプリケーションの現在の作業ディレクトリを基準に解決されます。

### オプション 2: カスタムプロバイダー {#option-2-custom-provider}

:::info ASP.NET Core のみ

`IMetadataCatalogProvider` 拡張ポイントは、現在 **ASP.NET Core** でのみ利用できます。Node.js と Java のアプリケーションでは、上記の JSON ファイルによる方法を使用する必要があります。

:::

`IMetadataCatalogProvider` を実装して、任意のソース（データベース、API、キー保管庫など）からデータソース定義を読み込みます。

**1. インターフェースの実装:**

```csharp title="DatabaseCatalogProvider.cs"
using Reveal.Sdk.AI.Metadata.Catalog;

public class DatabaseCatalogProvider : IMetadataCatalogProvider
{
    private readonly IMyDatasourceRepository _repository;

    public DatabaseCatalogProvider(IMyDatasourceRepository repository)
    {
        _repository = repository;
    }

    public async Task<MetadataCatalog> GetCatalogAsync()
    {
        var datasources = await _repository.GetAllDatasourcesAsync();

        return new MetadataCatalog
        {
            Datasources = datasources.Select(ds => new DatasourceSchema
            {
                Id = ds.Id,
                Provider = Enum.Parse<Provider>(ds.ProviderType)
            }).ToList()
        };
    }
}
```

**2. プロバイダーの登録:**

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .UseMetadataCatalogProvider<DatabaseCatalogProvider>()
    .AddOpenAI();
```

プロバイダークラスは依存性注入を通じて解決されるため、コンストラクタで必要なサービスを注入できます。

---

## メタデータマネージャーオプション {#metadata-manager-options}

**メタデータマネージャー**は、生成されたメタデータファイルがディスク上のどこに書き込まれるかを制御します。これらのファイルは一時的なものであり、自動的に生成され、いつでも再生成できます。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```json title="appsettings.json"
{
  "RevealAI": {
    "MetadataManager": {
      "OutputPath": "D:\\metadata\\output"
    }
  }
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript title="server.js"
const path = require('path');
const os = require('os');

revealAI.withOptions({
    defaultProvider: 'openai',
    settings: aiSettings,
    metadataCatalogFile: 'config/catalog.json',
    metadataManager: {
        outputPath: path.resolve(os.homedir(), 'AImetadata')
    }
});
```

  </TabItem>

  <TabItem value="java" label="Java">

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
        "config/catalog.json",
        new RevealAIPluginOptions.MetadataManagerOptions(
                Path.of(System.getProperty("user.home"), "AImetadata").toString()),
        null,
        Map.of("settings", aiSettings));
```

  </TabItem>
</Tabs>

| プロパティ | 型 | 必須 | 説明 |
|----------|------|----------|-------------|
| `OutputPath` | string | いいえ | 生成されたメタデータファイルが保存されるディレクトリ。デフォルトは `{user-home}/reveal/ai/metadata` です。 |

---

## メタデータサービスオプション {#metadata-service-options}

**メタデータサービス**は、メタデータがいつ生成されるかを制御します。既定では、アプリケーションの起動時に実行され、不足しているメタデータの生成、失敗したメタデータや古いメタデータの再試行、保留中のエンリッチメントの完了を行います。定期的なスケジュールで実行することもできます。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```json title="appsettings.json"
{
  "RevealAI": {
    "MetadataService": {
      "GenerateOnStartup": true,
      "CronSchedule": "0 0 * * *"
    }
  }
}
```

  </TabItem>

  <TabItem value="node" label="Node.js">

同じ `RevealAI` セクションを `withOptions` に渡します。プラグイン自体が定義していないオプションは、そのまま転送されます。

```javascript title="server.js"
revealAI.withOptions({
    defaultProvider: 'openai',
    settings: aiSettings,
    metadataCatalogFile: 'config/catalog.json',
    RevealAI: {
        MetadataService: {
            GenerateOnStartup: true,
            CronSchedule: '0 0 * * *'
        }
    }
});
```

  </TabItem>

  <TabItem value="java" label="Java">

同じ `RevealAI` セクションを `additionalOptions` マップで渡します。

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
        "config/catalog.json",
        null,
        null,
        Map.of(
                "settings", aiSettings,
                "RevealAI", Map.of(
                        "MetadataService", Map.of(
                                "GenerateOnStartup", true,
                                "CronSchedule", "0 0 * * *"))));
```

  </TabItem>
</Tabs>

| プロパティ | 型 | 必須 | 説明 |
|----------|------|----------|-------------|
| `GenerateOnStartup` | boolean | いいえ | `true` の場合、アプリケーション起動時に不足しているメタデータを生成します。デフォルトは `true` です。`false` でも `CronSchedule` が設定されている場合、起動時の実行では、失敗したメタデータや古いメタデータの再試行、`ForceRegeneration` の適用、保留中のエンリッチメントの完了が引き続き行われ、不足しているメタデータの生成のみがスキップされます。 |
| `CronSchedule` | string | いいえ | 定期的なメタデータ生成のための Cron 式で、UTC で評価されます（例: 毎日 UTC の午前 0 時に実行する場合は `"0 0 * * *"`）。 |
| `ForceRegeneration` | boolean | いいえ | `true` の場合、起動時とスケジュールによる実行で、メタデータがすでに存在していても再生成します。デフォルトは `false` です。 |

:::caution

`ForceRegeneration` を有効にすると、起動時とスケジュールによるすべての実行でメタデータ全体が再構築されます。メタデータサービスを実行する各インスタンスで、データソースへのクエリと AI リクエストが繰り返され、そのコストも発生します。メタデータの一部のみを更新するには、代わりにメタデータ生成エンドポイントへのターゲットを指定したリクエストを使用してください。

:::

すべてのデータソース、または特定のデータソース、データベース、テーブルのみを対象に、必要なときにメタデータを生成するには、[メタデータ生成エンドポイント](metadata-generation.md)（プレビュー）を使用します。

---

## 完全な設定例 {#complete-configuration-example}

各プラットフォームのカタログファイル、構成、およびサーバーへの登録を示す完全な例を以下に示します:

```json title="config/catalog.json"
{
  "Datasources": [
    {
      "Id": "NorthwindDB",
      "Provider": "SQLServer",
      "Databases": [
        {
          "Name": "Northwind",
          "DiscoveryMode": "Restricted",
          "Tables": [
            {
              "Name": "dbo.Orders",
              "Description": "Customer purchase orders",
              "Fields": [
                { "Name": "OrderDate", "Alias": "Order Date", "Description": "Date the order was placed" },
                { "Name": "ShipCountry", "Alias": "Ship Country" }
              ]
            },
            {
              "Name": "dbo.Customers",
              "Description": "Customer contact information"
            }
          ]
        }
      ]
    },
    {
      "Id": "SalesExcel",
      "Provider": "WebService"
    }
  ]
}
```

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```json title="appsettings.json"
{
  "RevealAI": {
    "OpenAI": {
      "ApiKey": "sk-your-api-key-here"
    },
    "MetadataManager": {
      "OutputPath": "D:\\metadata\\output"
    },
    "MetadataService": {
      "GenerateOnStartup": true,
      "CronSchedule": "0 0 * * *"
    }
  }
}
```

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddOpenAI();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');
const path = require('path');

const aiSettings = {
    openai: {
        ApiKey: process.env.OPENAI_API_KEY,
        Model: 'gpt-4.1'
    }
};

const revealOptions = {
    plugins: [
        revealAI.withOptions({
            defaultProvider: 'openai',
            settings: aiSettings,
            metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
            metadataManager: {
                outputPath: path.resolve('D:', 'metadata', 'output')
            }
        })
    ]
};

const app = express();
app.use('/', reveal(revealOptions));
app.listen(5111);
```

  </TabItem>

  <TabItem value="java" label="Java">

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", System.getenv("OPENAI_API_KEY"),
                "Model", "gpt-4.1"));

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
        Path.of("config", "catalog.json").toAbsolutePath().normalize().toString(),
        new RevealAIPluginOptions.MetadataManagerOptions(
                Path.of("D:", "metadata", "output").toString()),
        null,
        Map.of("settings", aiSettings));

IRevealServer revealServer = new RevealServerBuilder()
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions))
        .build();
```

  </TabItem>
</Tabs>
