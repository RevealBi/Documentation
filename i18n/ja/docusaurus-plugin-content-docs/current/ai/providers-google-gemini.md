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
| `CredentialsPath` | `string` | `""` | Google Cloud 認証情報 JSON ファイルのパス。 |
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
3. Vertex AI ユーザーロールを持つ **サービスアカウント**
4. サービスアカウントの **認証情報 JSON ファイル**

### 認証情報のセットアップ {#setting-up-credentials}

1. [Google Cloud Console](https://console.cloud.google.com) にアクセスします
2. **IAM と管理** > **サービスアカウント** に移動します
3. 新しいサービスアカウントを作成するか、既存のものを選択します
4. **Vertex AI ユーザー** ロールを付与します
5. JSON 形式でキーを作成し、ダウンロードします
6. `CredentialsPath` オプションをダウンロードした JSON ファイルのパスに設定します

プロバイダーは `CredentialsPath` オプションに基づいて、`GOOGLE_APPLICATION_CREDENTIALS` 環境変数を自動的に設定します。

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

Google Cloud 認証情報 JSON ファイルをソースコントロールにコミットしないでください。安全に保管し、環境変数または User Secrets を通じてパスを参照してください。

:::
