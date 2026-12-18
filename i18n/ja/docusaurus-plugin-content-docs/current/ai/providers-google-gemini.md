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

### 基本セットアップ {#basic-setup}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

`Program.cs` で Google Gemini プロバイダーを追加します：

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddReveal();

builder.Services.AddRevealAI()
    .AddGoogle(options =>
    {
        options.ProjectId = "your-gcp-project-id";
        options.CredentialsPath = "/path/to/credentials.json";
    });

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`settings` オブジェクトの `google` キーに Google の設定を渡します：

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');

const aiSettings = {
    google: {
        ProjectId: process.env.GCP_PROJECT_ID,
        CredentialsPath: '/path/to/credentials.json'
    }
};

const revealOptions = {
    plugins: [
        revealAI.withOptions({
            defaultProvider: 'google',
            settings: aiSettings
        })
    ]
};

const app = express();
app.use('/', reveal(revealOptions));
app.listen(5111);
```

  </TabItem>

  <TabItem value="java" label="Java">

`settings` マップの `google` キーに Google の設定を渡し、プラグインを登録します：

```java title="Application.java"
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

Map<String, Object> aiSettings = Map.of(
        "google", Map.of(
                "ProjectId", System.getenv("GCP_PROJECT_ID"),
                "CredentialsPath", "/path/to/credentials.json"));

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "google",
        "config/catalog.json",
        null,
        null,
        Map.of("settings", aiSettings));

IRevealServer revealServer = new RevealServerBuilder()
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions))
        .build();
```

  </TabItem>
</Tabs>

### 設定ファイルの使用 {#using-a-configuration-file}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

プロバイダーは `RevealAI:Google` 設定セクションに自動的にバインドされます：

```json title="appsettings.json"
{
  "RevealAI": {
    "Google": {
      "ProjectId": "your-gcp-project-id",
      "CredentialsPath": "/path/to/credentials.json",
      "Location": "us-central1",
      "Model": "gemini-2.5-pro"
    }
  }
}
```

設定バインディングを使用する場合、コードでのオプション設定は不要です：

```csharp
builder.Services.AddRevealAI()
    .AddGoogle();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js は `appsettings.json` にバインドしません。設定は環境変数、シークレット マネージャー、またはローカルの設定ファイルから読み込み、インラインで渡してください：

```javascript title="server.js"
const aiSettings = {
    google: {
        ProjectId: process.env.GCP_PROJECT_ID,
        CredentialsPath: '/path/to/credentials.json',
        Location: 'us-central1',
        Model: 'gemini-2.5-pro'
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

Java は `appsettings.json` にバインドしません。設定は環境変数、シークレット マネージャー、またはローカルの設定ファイルから読み込み、インラインで渡してください：

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "google", Map.of(
                "ProjectId", System.getenv("GCP_PROJECT_ID"),
                "CredentialsPath", "/path/to/credentials.json",
                "Location", "us-central1",
                "Model", "gemini-2.5-pro"));
```

  </TabItem>
</Tabs>

## オプション {#options}

オプション名はすべてのサーバー プラットフォームで共通です。ASP.NET では厳密に型指定された `options` オブジェクトで設定し、Node.js と Java では `google` 設定マップのキーとして設定します。

| プロパティ | 型 | デフォルト | 説明 |
|----------|------|---------|-------------|
| `ProjectId` | `string` | `""` | **必須。** Google Cloud プロジェクト ID。 |
| `CredentialsPath` | `string` | `""` | サービスアカウントの JSON キー ファイルのパス。`ServiceAccountJson` とどちらか一方のみを設定します。 |
| `ServiceAccountJson` | `string` | `""` | サービスアカウントの JSON キー ファイルの内容。シークレット マネージャーや環境変数でキーを管理する場合に使用します。`CredentialsPath` とどちらか一方のみを設定します。[キーを JSON で渡す](#passing-the-key-as-json)を参照してください。 |
| `Location` | `string` | `"us-central1"` | モデルの Google Cloud リージョン。 |
| `Publisher` | `string` | `"google"` | モデルのパブリッシャー。 |
| `Model` | `string` | `"gemini-2.5-pro"` | 使用する Gemini モデル。 |
| `Temperature` | `float` | `0` | ランダム性を制御（0.0 〜 2.0）。低い値ほど決定論的です。 |
| `MaxTokens` | `int` | `32768` | レスポンスで生成するトークンの最大数。 |
| `TopP` | `float` | `1` | Nucleus サンプリングパラメータ（0.0 〜 1.0）。 |
| `TopK` | `float` | `32` | Top-K サンプリングパラメータ。考慮するトップトークン数を制御します。 |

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
    .AddGoogle(options =>
    {
        options.ProjectId = "your-gcp-project-id";
        options.ServiceAccountJson = Environment.GetEnvironmentVariable("GCP_SERVICE_ACCOUNT_JSON")!;
    });
```

設定バインディングを使用する場合は、コードを省略して、User Secrets または環境変数でキーを設定することもできます。キーの名前は設定する場所によって異なります：

- **User Secrets**（およびその他の JSON 設定）ではコロンを使用します：`RevealAI:Providers:google:ServiceAccountJson`。
- **環境変数**ではダブル アンダースコアを使用します。ダブル アンダースコアをコロンに変換するのは環境変数プロバイダーだけです：`RevealAI__Providers__google__ServiceAccountJson`。

レガシーの `RevealAI:Google:ServiceAccountJson` と `RevealAI__Google__ServiceAccountJson` という名前もバインドされます。それ以外の名前でキーを設定してもエラーにはなりません。`ServiceAccountJson` は空のままとなり、プロバイダーはアプリケーションのデフォルト認証情報にフォールバックします。たとえば、キー ファイルの内容を User Secrets に保存するには、次のようにします：

```bash
dotnet user-secrets set "RevealAI:Providers:google:ServiceAccountJson" "$(cat /path/to/credentials.json)"
```

ASP.NET はすべての設定ソースをマージし、上記のコードはそれらの後に実行されます。`appsettings.json` に残っている `CredentialsPath`（たとえば[設定ファイルの例](#using-a-configuration-file)のもの）は `ServiceAccountJson` と一緒に設定されたままになるため、そちらからも削除してください。

  </TabItem>

  <TabItem value="node" label="Node.js">

`providers` の Google 接続に `serviceAccountJson` を設定します：

```javascript title="server.js"
revealAI.withOptions({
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
| `gemini-2.5-pro` | 最も高性能な Gemini モデル（デフォルト） |
| `gemini-2.5-flash` | ほとんどのタスクに高速で効率的 |
| `gemini-2.0-flash` | 前世代の高速モデル |

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .AddGoogle(options =>
    {
        options.ProjectId = "your-project-id";
        options.CredentialsPath = "/path/to/credentials.json";
        options.Model = "gemini-2.5-flash";
        options.Location = "us-east1";
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
const aiSettings = {
    google: {
        ProjectId: 'your-project-id',
        CredentialsPath: '/path/to/credentials.json',
        Model: 'gemini-2.5-flash',
        Location: 'us-east1'
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
Map<String, Object> aiSettings = Map.of(
        "google", Map.of(
                "ProjectId", "your-project-id",
                "CredentialsPath", "/path/to/credentials.json",
                "Model", "gemini-2.5-flash",
                "Location", "us-east1"));
```

  </TabItem>
</Tabs>

## リージョン {#regions}

`Location` オプションは、リクエストを処理する Google Cloud リージョンを決定します。一般的なオプションは以下の通りです：

- `us-central1`（デフォルト）
- `us-east1`
- `europe-west1`
- `asia-northeast1`
- `global`

レイテンシーを低減するために、アプリケーションに近いリージョンを選択してください。

:::danger 認証情報をコミットしないでください

Google Cloud 認証情報 JSON ファイルをソースコントロールにコミットしたり、その内容をコミット対象の設定に貼り付けたりしないでください。安全に保管し、環境変数、User Secrets、またはシークレット マネージャーを通じてパスまたは JSON を渡してください。

:::
