---
sidebar_label: Azure OpenAI
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Azure OpenAI プロバイダー

Azure OpenAI プロバイダーは、Reveal SDK AI を Azure の OpenAI Service と統合し、エンタープライズグレードのセキュリティとコンプライアンスを備えた独自の Azure サブスクリプションにデプロイされた OpenAI モデルを使用できます。

## インストール {#installation}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Azure OpenAI プロバイダーの NuGet パッケージをインストールします：

```bash
dotnet add package Reveal.Sdk.AI.AzureOpenAI
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Azure OpenAI プロバイダーは `reveal-sdk-node-ai` に含まれているため、追加のパッケージは不要です：

```bash npm2yarn
npm install reveal-sdk-node-ai
```

  </TabItem>

  <TabItem value="java" label="Java">

Azure OpenAI プロバイダーは `reveal-sdk-ai` に含まれているため、ベースの AI アーティファクト以外に追加の依存関係は不要です：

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

`Program.cs` で Azure OpenAI プロバイダーを追加します：

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddReveal();

builder.Services.AddRevealAI()
    .AddAzureOpenAI(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:AzureOpenAI:ApiKey"];
        options.Endpoint = "https://your-resource-name.openai.azure.com/";
        options.DeploymentName = "gpt-4o";
    });

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`settings` オブジェクトの `azure-openai` キーで Azure OpenAI の設定を渡します：

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');

const aiSettings = {
    'azure-openai': {
        ApiKey: process.env.AZURE_OPENAI_API_KEY,
        Endpoint: 'https://your-resource-name.openai.azure.com/',
        DeploymentName: 'gpt-4o'
    }
};

const revealOptions = {
    plugins: [
        revealAI.withOptions({
            defaultProvider: 'azure-openai',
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

`settings` マップの `azure-openai` キーで Azure OpenAI の設定を渡し、プラグインを登録します：

```java title="Application.java"
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

Map<String, Object> aiSettings = Map.of(
        "azure-openai", Map.of(
                "ApiKey", System.getenv("AZURE_OPENAI_API_KEY"),
                "Endpoint", "https://your-resource-name.openai.azure.com/",
                "DeploymentName", "gpt-4o"));

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "azure-openai",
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

プロバイダーは `RevealAI:AzureOpenAI` 設定セクションに自動的にバインドされます：

```json title="appsettings.json"
{
  "RevealAI": {
    "AzureOpenAI": {
      "ApiKey": "your-azure-api-key",
      "Endpoint": "https://your-resource-name.openai.azure.com/",
      "DeploymentName": "gpt-4o",
      "Temperature": 0.0,
      "MaxTokens": 4096
    }
  }
}
```

設定バインディングを使用する場合、コードでのオプション設定は不要です：

```csharp
builder.Services.AddRevealAI()
    .AddAzureOpenAI();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js は `appsettings.json` にバインドしません。環境変数、シークレット マネージャー、またはローカルの設定ファイルから設定を読み込み、インラインで渡します：

```javascript title="server.js"
const aiSettings = {
    'azure-openai': {
        ApiKey: process.env.AZURE_OPENAI_API_KEY,
        Endpoint: 'https://your-resource-name.openai.azure.com/',
        DeploymentName: 'gpt-4o',
        Temperature: 0.0,
        MaxTokens: 4096
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

Java は `appsettings.json` にバインドしません。環境変数、シークレット マネージャー、またはローカルの設定ファイルから設定を読み込み、インラインで渡します：

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "azure-openai", Map.of(
                "ApiKey", System.getenv("AZURE_OPENAI_API_KEY"),
                "Endpoint", "https://your-resource-name.openai.azure.com/",
                "DeploymentName", "gpt-4o",
                "Temperature", 0.0,
                "MaxTokens", 4096));
```

  </TabItem>
</Tabs>

## オプション {#options}

すべてのサーバー プラットフォームで同じオプション名を使用します。ASP.NET では厳密に型指定された `options` オブジェクトに設定し、Node.js と Java では `azure-openai` 設定マップのキーとして設定します。

| プロパティ | 型 | デフォルト | 説明 |
|----------|------|---------|-------------|
| `ApiKey` | `string` | `""` | **必須。** Azure OpenAI API キー。 |
| `Endpoint` | `string` | `""` | **必須。** Azure OpenAI エンドポイント URL（例: `https://your-resource-name.openai.azure.com/`）。 |
| `DeploymentName` | `string` | `""` | **必須。** Azure でのモデルデプロイメント名。 |
| `Temperature` | `float?` | `0.0` | ランダム性を制御（0.0 〜 2.0）。低い値ほど決定論的です。 |
| `MaxTokens` | `int?` | `4096` | レスポンスで生成するトークンの最大数。 |
| `TopP` | `float?` | `1.0` | Nucleus サンプリングパラメータ。 |
| `ReasoningEffort` | `string?` | `null` | 推論モデル（o3、o4 など）の推論努力レベル。 |

## Azure セットアップの前提条件 {#azure-setup-prerequisites}

Azure OpenAI プロバイダーを使用する前に、以下が必要です：

1. Azure OpenAI Service にアクセスできる **Azure サブスクリプション**
2. Azure ポータルで作成された **Azure OpenAI リソース**
3. そのリソース内の **モデルデプロイメント**（例: GPT-4o、GPT-4.1）
4. Azure ポータルからの **API キー** と **エンドポイント**

API キーとエンドポイントは、Azure ポータルの Azure OpenAI リソースの **Keys and Endpoint** セクションで確認できます。

## 推論モデル {#reasoning-models}

OpenAI プロバイダーと同様に、Azure OpenAI プロバイダーも推論モデルのデプロイメント（o1、o3、o4、gpt-5）を自動的に検出し、動作を調整します：

- 推論モデルでは Temperature が無効化されます
- 推論努力を設定できます

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .AddAzureOpenAI(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:AzureOpenAI:ApiKey"];
        options.Endpoint = "https://your-resource.openai.azure.com/";
        options.DeploymentName = "o3";
        options.ReasoningEffort = "Medium";
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
const aiSettings = {
    'azure-openai': {
        ApiKey: process.env.AZURE_OPENAI_API_KEY,
        Endpoint: 'https://your-resource.openai.azure.com/',
        DeploymentName: 'o3',
        ReasoningEffort: 'Medium'
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
Map<String, Object> aiSettings = Map.of(
        "azure-openai", Map.of(
                "ApiKey", System.getenv("AZURE_OPENAI_API_KEY"),
                "Endpoint", "https://your-resource.openai.azure.com/",
                "DeploymentName", "o3",
                "ReasoningEffort", "Medium"));
```

  </TabItem>
</Tabs>

:::danger API キーをコミットしないでください

API キーをソースコントロールにコミットしないでください。常に環境変数、User Secrets、または安全なキー管理サービスを使用してください。

:::
