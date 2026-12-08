---
sidebar_label: Google Gemini
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Google Gemini プロバイダー

Google Gemini プロバイダーは、Reveal SDK AI を Google Cloud の Vertex AI プラットフォームと統合し、Google の Gemini ファミリーのモデルへのアクセスを可能にします。

## インストール {#installation}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Google プロバイダーの NuGet パッケージをインストールします：

```bash
dotnet add package Reveal.Sdk.AI.Google
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Google プロバイダーは `reveal-sdk-node-ai` に含まれているため、追加のパッケージは不要です：

```bash npm2yarn
npm install reveal-sdk-node-ai
```

  </TabItem>

  <TabItem value="java" label="Java">

Google プロバイダーは `reveal-sdk-ai` に含まれているため、基本の AI アーティファクト以外に追加の依存関係は不要です：

```xml title="pom.xml"
<dependency>
  <groupId>io.revealbi</groupId>
  <artifactId>reveal-sdk-ai</artifactId>
  <version>1.0.6-SNAPSHOT</version>
</dependency>
```

  </TabItem>
</Tabs>

## 設定 {#configuration}

Google プロバイダーは、`google` という名前の**プロバイダー接続**（プロジェクト、ロケーション、認証情報）を登録します。Gemini モデルとその生成設定は**プロファイル**で選択します。クライアントが選択するのはプロファイルであり、モデルを直接選択することはありません。この 2 つの関係については、[AI プロバイダーとプロファイル](providers-overview.md)を参照してください。

明示的なプロファイルも[動的](byok.md)プロファイルも定義しない場合、Reveal は `gemini-3.5-flash` を使用する `google` という名前のデフォルト プロファイルを作成します。

### 基本セットアップ {#basic-setup}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

`Program.cs` で Google 接続とプロファイルを登録します：

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddReveal();

builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddGoogle(options =>
    {
        options.ProjectId = "your-gcp-project-id";
        options.CredentialsPath = "/path/to/credentials.json";
    })
    .AddProfile("default", p =>
    {
        p.Provider = "google";
        p.Model = "gemini-3.5-flash";
    })
    .SetDefaultProfile("default");

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`providers` で Google 接続を宣言し、`profiles` でその接続を使用するプロファイルを宣言します：

```javascript title="server.js"
const path = require('path');
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');

const revealOptions = {
    plugins: [
        revealAI.withOptions({
            metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
            providers: {
                google: {
                    type: 'Google',
                    projectId: process.env.GCP_PROJECT_ID,
                    credentialsPath: '/path/to/credentials.json'
                }
            },
            profiles: {
                default: { provider: 'google', model: 'gemini-3.5-flash' }
            },
            defaultProfile: 'default'
        })
    ]
};

const app = express();
app.use('/', reveal(revealOptions));
app.listen(5111);
```

  </TabItem>

  <TabItem value="java" label="Java">

`addProvider` で Google 接続を追加し、`addProfile` でその接続を使用するプロファイルを追加してから、プラグインを登録します：

```java title="Application.java"
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .metadataCatalogFile("config/catalog.json")
        .addProvider("google", Map.of(
                "type", "Google",
                "projectId", System.getenv("GCP_PROJECT_ID"),
                "credentialsPath", "/path/to/credentials.json"))
        .addProfile("default", Map.of("provider", "google", "model", "gemini-3.5-flash"))
        .defaultProfile("default")
        .build();

IRevealServer revealServer = new RevealServerBuilder()
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions))
        .build();
```

  </TabItem>
</Tabs>

どのセットアップでも、AI が使用できるデータソースを定義する[メタデータカタログ](metadata-catalog.md)のソースが必要です。ASP.NET では `UseMetadataCatalogFile`、Node.js と Java では `metadataCatalogFile` を使用します。ソースがないと、Node.js と Java のプラグインは起動時に「No metadata catalog source configured」というエラーで停止します。

### 設定ファイルの使用 {#using-a-configuration-file}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

プロバイダーは `RevealAI:Providers:google` 設定セクションに、プロファイルは `RevealAI:Profiles` にバインドされます：

```json title="appsettings.json"
{
  "RevealAI": {
    "Providers": {
      "google": {
        "ProjectId": "your-gcp-project-id",
        "CredentialsPath": "/path/to/credentials.json",
        "Location": "global"
      }
    },
    "Profiles": {
      "default": {
        "Provider": "google",
        "Model": "gemini-3.5-flash",
        "Temperature": 0,
        "MaxOutputTokens": 8192,
        "AdditionalProperties": { "topK": 32 }
      }
    },
    "DefaultProfile": "default"
  }
}
```

設定バインディングを使用する場合、コードで追加するのはカタログソースのみです。カタログソースには対応する設定キーがありません：

```csharp
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddGoogle();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js は `appsettings.json` にバインドしません。設定は環境変数、シークレット マネージャー、またはローカルの設定ファイルから読み込み、インラインで渡してください：

```javascript title="server.js"
revealAI.withOptions({
    metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
    providers: {
        google: {
            type: 'Google',
            projectId: process.env.GCP_PROJECT_ID,
            credentialsPath: '/path/to/credentials.json',
            location: 'global'
        }
    },
    profiles: {
        default: {
            provider: 'google',
            model: 'gemini-3.5-flash',
            temperature: 0,
            maxOutputTokens: 8192,
            additionalProperties: { topK: 32 }
        }
    },
    defaultProfile: 'default'
});
```

  </TabItem>

  <TabItem value="java" label="Java">

Java は `appsettings.json` にバインドしません。設定は環境変数、シークレット マネージャー、またはローカルの設定ファイルから読み込み、インラインで渡してください：

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .metadataCatalogFile("config/catalog.json")
        .addProvider("google", Map.of(
                "type", "Google",
                "projectId", System.getenv("GCP_PROJECT_ID"),
                "credentialsPath", "/path/to/credentials.json",
                "location", "global"))
        .addProfile("default", Map.of(
                "provider", "google",
                "model", "gemini-3.5-flash",
                "temperature", 0,
                "maxOutputTokens", 8192,
                "additionalProperties", Map.of("topK", 32)))
        .defaultProfile("default")
        .build();
```

  </TabItem>
</Tabs>

### レガシー設定 {#legacy-configuration}

以前のバージョンでは、モデルとその生成設定を Google 接続で設定していました。`AddGoogle` のオプションまたは `RevealAI:Google` セクションの `Model`、`Temperature`、`MaxTokens`、`TopP`、`TopK`、および Node.js と Java の `defaultProvider` と `settings` プラグイン オプションです。この設定は引き続き動作しますが、非推奨です。独自のプロファイル（明示的または動的）を定義していない限り、Reveal はこの設定を `google` という名前のプロファイルに変換します。

`Model` を指定しないレガシー設定では、`gemini-3.5-flash` が使用されます。以前のバージョンの Google プロバイダーのデフォルトは `gemini-2.5-pro` でしたが、このモデルは 2026 年 10 月 20 日に Google によって提供終了となったため、アップグレード後にこのデフォルトを維持することはできません。このデフォルトに依存していた場合は、`Model`（またはプロファイルの `Model`）を[利用可能なモデル](#available-models)に記載されている現行のモデルに設定してください。

:::caution 段階的な移行

自動生成される `google` プロファイルは、明示的なプロファイルも動的プロファイルも定義していない間のみ存在します。最初の `AddProfile`、`RevealAI:Profiles` のエントリ、または動的プロファイルを追加すると、このプロファイルは削除されるため、引き続き `google` を選択しているクライアントやインテントのマッピングは解決できなくなります。移行中は、`Model` に設定していたモデルを使用する `google` という名前のプロファイルを自分で定義してください。

:::

プロファイルに移行するには、接続オプション（`ProjectId`、認証情報、`Location`、`Publisher`、`NetworkTimeout`）は接続に残し、モデルの設定をプロファイルに移動します：

| レガシーの接続オプション | プロファイルの設定 |
|---|---|
| `Model` | `Model` |
| `Temperature` | `Temperature` |
| `MaxTokens` | `MaxOutputTokens` |
| `TopP` | `TopP` |
| `TopK` | `AdditionalProperties["topK"]` |

ASP.NET では、レガシーの `RevealAI:Google` セクションも `RevealAI:Providers:google` と並行して引き続きバインドされます。両方で同じオプションが設定されている場合は、`RevealAI:Providers:google` が優先されます。Node.js と Java では、プラグイン オプションで新しいオプション（Node.js では `providers`、`profiles`、`intents`、`defaultProfile`、`dynamicProfiles`、Java では `addProvider`、`addProfile`、`mapIntent`、`defaultProfile`、`addDynamicProfile`）のいずれかを使用すると、レガシーの `settings` は無視されます。

## オプション {#options}

### 接続オプション {#connection-options}

オプション名はすべてのサーバー プラットフォームで共通です。ASP.NET では厳密に型指定された `options` オブジェクトまたは `RevealAI:Providers:google` セクションで設定し、Node.js と Java では `google` プロバイダーのエントリで設定します。

| プロパティ | 型 | デフォルト | 説明 |
|----------|------|---------|-------------|
| `ProjectId` | `string` | `""` | **必須。** Google Cloud プロジェクト ID。 |
| `CredentialsPath` | `string` | `""` | サービスアカウントの JSON キー ファイルのパス。`ServiceAccountJson` とどちらか一方のみを設定します。 |
| `ServiceAccountJson` | `string` | `""` | サービスアカウントの JSON キー ファイルの内容。シークレット マネージャーや環境変数でキーを管理する場合に使用します。`CredentialsPath` とどちらか一方のみを設定します。[キーを JSON で渡す](#passing-the-key-as-json)を参照してください。 |
| `Location` | `string` | `"global"` | Vertex AI がリクエストを処理する場所：`global`、マルチリージョン（`us` または `eu`）、または `europe-west2` などの単一リージョン。[ロケーション](#locations)を参照してください。 |
| `Publisher` | `string` | `"google"` | モデルのパブリッシャー。 |
| `NetworkTimeout` | `int` | *（なし）* | Vertex AI の呼び出しに対するリクエストごとのタイムアウト（秒、省略可能）。設定する場合は 0 より大きい値にする必要があります。 |

`CredentialsPath` と `ServiceAccountJson` のどちらも設定しない場合、プロバイダーは[アプリケーションのデフォルト認証情報](#setting-up-credentials)を使用します。

### プロファイルの設定 {#profile-settings}

これらは Google 接続を使用するプロファイルで設定します。`DisplayName` や `Description` など、すべてのプロファイルに共通する設定については、[AI プロバイダーとプロファイル](providers-overview.md#profiles)を参照してください。

| 設定 | 説明 |
|---------|-------------|
| `Provider` | **必須。** 接続の名前。別の名前で登録した場合を除き、`google` です。 |
| `Model` | **必須。** `gemini-3.5-flash` などの Gemini モデル ID。[利用可能なモデル](#available-models)を参照してください。 |
| `Temperature` | ランダム性を制御（0.0 〜 2.0）。低い値ほど決定論的です。 |
| `MaxOutputTokens` | レスポンスで生成するトークンの最大数。 |
| `TopP` | Nucleus サンプリングパラメータ（0.0 〜 1.0）。 |
| `AdditionalProperties["topK"]` | Gemini の Top-K サンプリングパラメータ。考慮する上位トークンの数を指定します。 |

プロファイルで設定しない項目には、モデル自体のデフォルト値が使用されます。明示的なプロファイルも動的プロファイルも定義しない場合に Reveal が作成するデフォルト プロファイルでは、`Temperature` は 0、`MaxOutputTokens` は 32768、`TopP` は 1、`topK` は 32 です。

## Google Cloud の前提条件 {#google-cloud-prerequisites}

Google Gemini プロバイダーを使用する前に、以下が必要です：

1. 課金が有効な **Google Cloud プロジェクト**
2. プロジェクトで **Vertex AI API** が有効化されていること
3. プロバイダーが認証に使用する、**Vertex AI ユーザー** ロールを持つ ID（[認証情報のセットアップ](#setting-up-credentials)を参照）

### 認証情報のセットアップ {#setting-up-credentials}

プロバイダーは次のいずれかの方法で認証します：

- **サービスアカウント キー。** `CredentialsPath` にキー ファイルのパスを設定するか、`ServiceAccountJson` にファイルの内容を渡します。以下の[サービスアカウント キーの作成](#creating-a-service-account-key)の手順に従ってください。
- **[アプリケーションのデフォルト認証情報](https://cloud.google.com/docs/authentication/application-default-credentials)（ADC）。** 両方のオプションを空のままにすると、プロバイダーは実行環境から認証情報を検索します。対象は、`GOOGLE_APPLICATION_CREDENTIALS` 環境変数で指定されたファイル、`gcloud auth application-default login` 実行後のご自身のアカウント（ローカル開発に便利です）、またはアプリケーションを実行している Google Cloud リソース（Cloud Run、GKE、Compute Engine など）に関連付けられたサービスアカウントです。キー ファイルは不要で、ADC がサポートする種類の認証情報であれば使用できます。ADC が見つけた ID には Vertex AI ユーザー ロールが必要です。

#### サービスアカウント キーの作成 {#creating-a-service-account-key}

以下の手順は、キーによる認証（`CredentialsPath` または `ServiceAccountJson`）にのみ適用されます：

1. [Google Cloud Console](https://console.cloud.google.com) にアクセスします
2. **IAM と管理** > **サービスアカウント** に移動します
3. 新しいサービスアカウントを作成するか、既存のものを選択します
4. **Vertex AI ユーザー** ロールを付与します
5. JSON 形式でキーを作成し、ダウンロードします
6. `CredentialsPath` オプションをダウンロードした JSON ファイルのパスに設定するか、ファイルの内容を `ServiceAccountJson` に渡します

プロバイダーはキーを Vertex AI クライアントに直接渡します。環境変数は変更しないため、アプリケーション内の他の Google ライブラリはそれぞれの認証情報をそのまま使用します。

`CredentialsPath` と `ServiceAccountJson` はサービスアカウント キーのみを受け付けます。キーが無効な場合、別の種類の Google 認証情報（gcloud のユーザー認証情報や Workload Identity 連携の構成など）である場合、または両方のオプションが設定されている場合、プロバイダーは起動時にエラーで停止します。この制限は ADC には適用されません。別の種類の認証情報を使用するには、両方のオプションを空のままにしてください。

### キーを JSON で渡す {#passing-the-key-as-json}

キーをファイルではなくシークレット マネージャーや環境変数で管理している場合は、JSON 自体を `ServiceAccountJson` に渡します。これは `CredentialsPath` の代わりとなるオプションです。上記のファイルベースのセットアップから切り替える場合は、`CredentialsPath` を設定しているすべての場所から削除してください。両方が設定されているとプロバイダーは起動時に停止します。以下の例では、`GCP_SERVICE_ACCOUNT_JSON` 環境変数からキーを読み込みます：

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddGoogle(options =>
    {
        options.ProjectId = "your-gcp-project-id";
        options.ServiceAccountJson = Environment.GetEnvironmentVariable("GCP_SERVICE_ACCOUNT_JSON")!;
    });
```

設定バインディングを使用する場合は、コードを省略して、User Secrets または環境変数でキーを設定することもできます。キーの名前は設定する場所によって異なります：

- **User Secrets**（およびその他の JSON 設定）ではコロンを使用します：`RevealAI:Providers:google:ServiceAccountJson`。
- **環境変数**ではダブル アンダースコアを使用します。ダブル アンダースコアをコロンに変換するのは環境変数プロバイダーだけです：`RevealAI__Providers__google__ServiceAccountJson`。

レガシーのセクション（[レガシー設定](#legacy-configuration)を参照）の `RevealAI:Google:ServiceAccountJson` と `RevealAI__Google__ServiceAccountJson` という名前もバインドされます。それ以外の名前でキーを設定してもエラーにはなりません。`ServiceAccountJson` は空のままとなり、プロバイダーはアプリケーションのデフォルト認証情報にフォールバックします。たとえば、キー ファイルの内容を User Secrets に保存するには、次のようにします：

```bash
dotnet user-secrets set "RevealAI:Providers:google:ServiceAccountJson" "$(cat /path/to/credentials.json)"
```

ASP.NET はすべての設定ソースをマージし、上記のコードはそれらの後に実行されます。`appsettings.json` に残っている `CredentialsPath`（たとえば[設定ファイルの例](#using-a-configuration-file)のもの）は `ServiceAccountJson` と一緒に設定されたままになるため、そちらからも削除してください。

  </TabItem>

  <TabItem value="node" label="Node.js">

`providers` の Google 接続に `serviceAccountJson` を設定します：

```javascript title="server.js"
revealAI.withOptions({
    metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
    providers: {
        google: {
            type: 'Google',
            projectId: process.env.GCP_PROJECT_ID,
            serviceAccountJson: process.env.GCP_SERVICE_ACCOUNT_JSON
        }
    },
    profiles: {
        default: { provider: 'google', model: 'gemini-3.5-flash' }
    },
    defaultProfile: 'default'
});
```

レガシーの `defaultProvider` オプションと `settings` オプションを使用する場合は、代わりに `google` 設定で指定します：

```javascript title="server.js"
// レガシー設定: defaultProvider と settings
const aiSettings = {
    google: {
        ProjectId: process.env.GCP_PROJECT_ID,
        ServiceAccountJson: process.env.GCP_SERVICE_ACCOUNT_JSON
    }
};
```

プラグイン オプションで `providers`、`profiles`、`intents`、`defaultProfile`、`dynamicProfiles` のいずれかを使用すると、レガシーの `settings` は無視されます。その場合は、`providers` のエントリに `serviceAccountJson` を設定してください。

  </TabItem>

  <TabItem value="java" label="Java">

`addProvider` の Google 接続に `serviceAccountJson` を設定します：

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .metadataCatalogFile("config/catalog.json")
        .addProvider("google", Map.of(
                "type", "Google",
                "projectId", System.getenv("GCP_PROJECT_ID"),
                "serviceAccountJson", System.getenv("GCP_SERVICE_ACCOUNT_JSON")))
        .addProfile("default", Map.of("provider", "google", "model", "gemini-3.5-flash"))
        .defaultProfile("default")
        .build();
```

レガシーの `defaultProvider` オプションと `settings` オプションを使用する場合は、代わりに `google` 設定で指定します：

```java title="Application.java"
// レガシー設定: defaultProvider と settings
Map<String, Object> aiSettings = Map.of(
        "google", Map.of(
                "ProjectId", System.getenv("GCP_PROJECT_ID"),
                "ServiceAccountJson", System.getenv("GCP_SERVICE_ACCOUNT_JSON")));
```

プラグイン オプションで `addProvider`、`addProfile`、`mapIntent`、`defaultProfile`、`addDynamicProfile` のいずれかを使用すると、レガシーの `settings` は無視されます。その場合は、`addProvider` のエントリに `serviceAccountJson` を設定してください。

  </TabItem>
</Tabs>

サーバーを実行する環境で `GCP_SERVICE_ACCOUNT_JSON`（Node.js と Java の例では `GCP_PROJECT_ID` も）が設定されていることを確認してください。キーの変数が存在しない場合、ASP.NET と Node.js では `ServiceAccountJson` が空のままとなり、プロバイダーはエラーにならずにアプリケーションのデフォルト認証情報にフォールバックします。Java では `Map.of` が `null` 値を受け付けないため、変数が存在しないと設定の構築中に `NullPointerException` がスローされます。

## 利用可能なモデル {#available-models}

| モデル | 説明 |
|-------|-------------|
| `gemini-3.5-flash` | 推奨。プロファイルを定義しない場合に Reveal が作成するデフォルト プロファイルのモデル |
| `gemini-3.5-flash-lite` | 軽いワークロード向けの低コストなモデル |
| `gemini-3.8-flash` | 長い複数ステップのタスク向けの新しい Flash モデル |

Google は Gemini モデルの追加と提供終了を定期的に行っており（2.5 モデルは 2026 年 10 月 20 日に提供終了）、利用できるモデルはロケーションによって異なります。現行のモデルとその提供終了日については、Google の [Gemini モデルのバージョン](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/model-versions)を参照してください。複数のモデルを使用するには、モデルごとにプロファイルを定義します：

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddGoogle(options =>
    {
        options.ProjectId = "your-project-id";
        options.CredentialsPath = "/path/to/credentials.json";
    })
    .AddProfile("fast", p => { p.Provider = "google"; p.Model = "gemini-3.5-flash"; })
    .AddProfile("lite", p => { p.Provider = "google"; p.Model = "gemini-3.5-flash-lite"; })
    .SetDefaultProfile("fast");
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
revealAI.withOptions({
    metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
    providers: {
        google: {
            type: 'Google',
            projectId: 'your-project-id',
            credentialsPath: '/path/to/credentials.json'
        }
    },
    profiles: {
        fast: { provider: 'google', model: 'gemini-3.5-flash' },
        lite: { provider: 'google', model: 'gemini-3.5-flash-lite' }
    },
    defaultProfile: 'fast'
});
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .metadataCatalogFile("config/catalog.json")
        .addProvider("google", Map.of(
                "type", "Google",
                "projectId", "your-project-id",
                "credentialsPath", "/path/to/credentials.json"))
        .addProfile("fast", Map.of("provider", "google", "model", "gemini-3.5-flash"))
        .addProfile("lite", Map.of("provider", "google", "model", "gemini-3.5-flash-lite"))
        .defaultProfile("fast")
        .build();
```

  </TabItem>
</Tabs>

## ロケーション {#locations}

`Location` オプションは、Vertex AI がリクエストを処理する場所を設定します。次の 3 種類のロケーションを指定できます：

| 種類 | `Location` | エンドポイント |
|------|------------|----------|
| グローバル（デフォルト） | `global` | `aiplatform.googleapis.com` |
| マルチリージョン | `us`、`eu` | `aiplatform.us.rep.googleapis.com`、`aiplatform.eu.rep.googleapis.com` |
| 単一リージョン | `us-central1`、`europe-west2`、`asia-northeast1` など | `{region}-aiplatform.googleapis.com` |

デフォルトの `global` は、最も多くのモデルを利用できます。新しい Gemini モデルは、最初はグローバル エンドポイントでのみ提供されることがよくあります。データ所在地の要件など、リクエストを特定の地域で処理する必要がある場合は、マルチリージョンまたは単一リージョンを使用してください。

すべてのモデルがすべてのロケーションで利用できるわけではありません。たとえば、`gemini-3.5-flash` は `global` と `us` および `eu` のマルチリージョンで利用できますが、`us-central1` では利用できません。`Location` を設定する前に、Google の [Gemini モデルのバージョン](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/model-versions)でモデルのページを開き、利用できるロケーションを確認してください。

:::caution アップグレード時はデータ所在地を確認してください

以前のバージョンの SDK では `us-central1` がデフォルトでした。`Location` を設定していない場合、アップグレード後は、これまで `us-central1` に送信されていたリクエストがグローバル エンドポイントに送信されるようになり、Google はそのモデルを利用できる任意のリージョンでリクエストを処理できます。リクエストを特定の地域で処理する必要がある場合は、アップグレードする前に、`Location` をマルチリージョン（`us` または `eu`）か、使用するモデルを提供している単一リージョンに設定してください。

また、以前のバージョンでは `us` と `eu` のマルチリージョンはサポートされていませんでした。それらのバージョンでは、`Location` を `global` か単一リージョンに設定してください。

:::

:::danger 認証情報をコミットしないでください

Google Cloud 認証情報 JSON ファイルをソースコントロールにコミットしたり、その内容をコミット対象の設定に貼り付けたりしないでください。安全に保管し、環境変数、User Secrets、またはシークレット マネージャーを通じてパスまたは JSON を渡してください。

:::
