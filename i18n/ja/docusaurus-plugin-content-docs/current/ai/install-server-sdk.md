---
sidebar_label: サーバー SDK のインストール
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# AI サーバー SDK のインストール

Reveal SDK AI サーバーは、アプリケーションで AI 機能を動作させるために必要なバックエンドサービスを提供します。LLM プロバイダーと統合し、インサイト生成、ダッシュボード作成、会話型アナリティクスなどの AI 操作を管理します。

AI サーバー SDK は **ASP.NET Core**、**Node.js**、**Java** 向けに提供されています。セットアップ手順はプラットフォーム間で 1 対 1 に対応しています。AI パッケージをインストールし、LLM プロバイダーを設定し、メタデータカタログを指定して、実行します。

## 前提条件 {#prerequisites}

AI サーバー SDK をインストールする前に、以下を確認してください：

1. ベースの [Reveal SDK サーバー](/web/install-server-sdk) がインストールおよび設定済みであること
2. プロジェクトのプラットフォームランタイム：
   - **ASP.NET Core**: .NET 8.0 以上
   - **Node.js**: Node.js 16 以上
   - **Java**: Java 17 以上および Maven 3.6 以上
3. 少なくとも 1 つの LLM プロバイダー（OpenAI、Anthropic、Google など）へのアクセス
4. LLM プロバイダーの API キーが設定済みであること

## ステップ 1: AI パッケージのインストール {#step-1-install-the-ai-package}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

ASP.NET Core 用の AI サーバー SDK は NuGet パッケージとして配布されています。ソリューションまたはプロジェクトを右クリックして **Manage NuGet Packages** を選択し、**Reveal.Sdk.AI.AspNetCore** をインストールします。

または .NET CLI を使用する場合：

```bash
dotnet add package Reveal.Sdk.AI.AspNetCore
```

または Package Manager Console を使用する場合：

```bash
Install-Package Reveal.Sdk.AI.AspNetCore
```

  </TabItem>

  <TabItem value="node" label="Node.js">

**reveal-sdk-node-ai** npm パッケージをインストールします：

```bash npm2yarn
npm install reveal-sdk-node-ai
```

  </TabItem>

  <TabItem value="java" label="Java">

`pom.xml` に Reveal Maven リポジトリと **reveal-sdk-ai** 依存関係を追加します：

```xml title="pom.xml"
<repositories>
  <repository>
    <id>reveal.public</id>
    <url>https://maven.revealbi.io/repository/public</url>
  </repository>
  <repository>
    <id>reveal.snapshots</id>
    <url>https://maven.revealbi.io/repository/snapshots</url>
  </repository>
</repositories>

<dependencies>
  <dependency>
    <groupId>io.revealbi</groupId>
    <artifactId>reveal-sdk-ai</artifactId>
    <version>1.0.6-SNAPSHOT</version>
  </dependency>
</dependencies>
```

次に、以下を実行します：

```bash
mvn install
```

  </TabItem>
</Tabs>

## ステップ 2: AI サービスの登録 {#step-2-register-the-ai-services}

AI SDK はベースの Reveal SDK を拡張するため、両方の設定が必要です。アプリケーションで Reveal を構成している場所で AI サービスを登録します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

// Add Reveal SDK (required)
builder.Services.AddControllers().AddReveal();

// Add Reveal AI services
builder.Services.AddRevealAI();

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Reveal オプションの `plugins` 配列に `revealAI.withOptions(...)` を追加します：

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');

const revealOptions = {
    plugins: [
        revealAI.withOptions({
            defaultProvider: 'openai',
            settings: { /* configured in the next step */ }
        })
    ]
};

const app = express();
app.use('/', reveal(revealOptions));
app.listen(5111);
```

  </TabItem>

  <TabItem value="java" label="Java">

`RevealAIPluginOptions` を作成し、`RevealServerBuilder.addPlugin(...)` を使用して `RevealAIPlugin.withOptions(...)` を追加します：

```java title="Application.java"
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
        /* metadataCatalogFile  */ "config/catalog.json",
        /* metadataManager      */ null,
        /* contextManager       */ null,
        /* additionalOptions    */ Map.of("settings", /* configured in the next step */ Map.of()));

IRevealServer revealServer = new RevealServerBuilder()
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions))
        .build();
```

  </TabItem>
</Tabs>

## ステップ 3: LLM プロバイダーのインストールと設定 {#step-3-install-and-configure-an-llm-provider}

使用する LLM プロバイダーを設定します。各プロバイダーのトピック（[OpenAI](providers-openai.md)、[Azure OpenAI](providers-azure-openai.md)、[Anthropic](providers-anthropic.md)、[Google Gemini](providers-google-gemini.md)）に詳しいセットアップ手順があります。以下は OpenAI のクイックスタートです。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

プロバイダーの NuGet パッケージをインストールし、`AddRevealAI()` の後に `.AddOpenAI(...)` をチェーンします：

```bash
dotnet add package Reveal.Sdk.AI.OpenAI
```

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:OpenAI:ApiKey"];
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js では、プロバイダーパッケージは `reveal-sdk-node-ai` に同梱されているため、追加のインストールは不要です。プロバイダーの設定は、小文字のプロバイダーキーを使用して `settings` オプションで渡します：

```javascript title="server.js"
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
            settings: aiSettings
        })
    ]
};
```

  </TabItem>

  <TabItem value="java" label="Java">

Java では、プロバイダーの実装は `reveal-sdk-ai` に同梱されているため、追加の依存関係は不要です。プロバイダーの設定は、小文字のプロバイダーキーを使用して `additionalOptions` マップで渡します：

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", System.getenv("OPENAI_API_KEY"),
                "Model", "gpt-4.1"));

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
        "src/main/resources/Reveal/Metadata/catalog.json",
        null,
        null,
        Map.of("settings", aiSettings));
```

  </TabItem>
</Tabs>

利用可能な組み込みプロバイダー：

| プロバイダー | ASP.NET NuGet | Node.js / Java キー | ガイド |
|----------|--------------|--------------------|-------|
| OpenAI | `Reveal.Sdk.AI.OpenAI` | `openai` | [セットアップガイド](/ai/providers-openai) |
| Azure OpenAI | `Reveal.Sdk.AI.AzureOpenAI` | `azure-openai` | [セットアップガイド](/ai/providers-azure-openai) |
| Anthropic | `Reveal.Sdk.AI.Anthropic` | `anthropic` | [セットアップガイド](/ai/providers-anthropic) |
| Google Gemini | `Reveal.Sdk.AI.Google` | `google` | [セットアップガイド](/ai/providers-google-gemini) |

:::danger API キーをコミットしないでください

API キーをソースコントロールにコミットしないでください。常に環境変数、User Secrets、または安全なキー管理サービスを使用してください。

:::

## ステップ 4: メタデータプロバイダーのインストールと設定 {#step-4-install-and-configure-a-metadata-provider}

メタデータカタログは、どのデータソースが存在するかを AI に伝えます。ディスク上の JSON ファイルから、またはカスタムプロバイダー（データベースベースなど）から読み込むことができます。組み込みのファイルプロバイダーを使用する場合は、AI ビルダーに JSON カタログを指定します。

**1. カタログファイルを作成します：**

```json title="config/catalog.json"
{
  "Datasources": [
    {
      "Id": "NorthwindDB",
      "Provider": "SQLServer"
    }
  ]
}
```

**2. ビルダーにファイルを指定します：**

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json");
```

  </TabItem>

  <TabItem value="node" label="Node.js">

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

## 完全な例 {#complete-example}

AI 機能がエンドツーエンドで設定された完全なサーバーの例を以下に示します。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

// Add CORS for cross-origin requests
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Add base Reveal SDK
builder.Services.AddControllers().AddReveal(revealBuilder =>
{
    revealBuilder.AddSettings(settings =>
    {
        settings.LocalFileStoragePath = "Data";
    });
});

// Add Reveal AI with OpenAI provider
builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:OpenAI:ApiKey"];
        options.Model = "gpt-4.1";
    })
    .UseMetadataCatalogFile("config/catalog.json");

var app = builder.Build();

app.UseCors();
app.MapControllers();

app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');
const cors = require('cors');
const path = require('path');
const os = require('os');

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
            metadataCatalogFile: path.resolve(__dirname, 'Reveal', 'Metadata', 'catalog.json'),
            metadataManager: {
                outputPath: path.resolve(os.homedir(), 'AImetadata'),
            }
        })
    ]
};

const app = express();
app.use(cors());
app.use('/', reveal(revealOptions));

const PORT = parseInt(process.env.PORT || '5111', 10);
app.listen(PORT, () => {
    console.log(`Reveal AI server running on http://localhost:${PORT}`);
});
```

  </TabItem>

  <TabItem value="java" label="Java">

```java title="Application.java"
package com.example;

import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;
import io.revealbi.servlet.RevealEngineServlet;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.servlet.ServletRegistrationBean;
import org.springframework.context.annotation.Bean;

import java.nio.file.Path;
import java.util.Map;

@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }

    @Bean
    public IRevealServer revealServer() {
        Map<String, Object> aiSettings = Map.of(
                "openai", Map.of(
                        "ApiKey", System.getenv("OPENAI_API_KEY"),
                        "Model", "gpt-4.1"));

        RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
                "openai",
                Path.of("src", "main", "resources", "Reveal", "Metadata", "catalog.json")
                        .toAbsolutePath().normalize().toString(),
                new RevealAIPluginOptions.MetadataManagerOptions(
                        Path.of(System.getProperty("user.home"), "AImetadata").toString()),
                null,
                Map.of("settings", aiSettings));

        return new RevealServerBuilder()
                .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions))
                .build();
    }

    @Bean
    ServletRegistrationBean<RevealEngineServlet> revealServlet(IRevealServer revealServer) {
        ServletRegistrationBean<RevealEngineServlet> registration =
                new ServletRegistrationBean<>(new RevealEngineServlet(revealServer), "/*");
        registration.setAsyncSupported(true);
        registration.setLoadOnStartup(1);
        return registration;
    }
}
```

  </TabItem>
</Tabs>

## インストールの確認 {#verify-installation}

インストール後、AI SDK が正しく設定されていることを確認します。

### ステップ 1: アプリケーションの実行 {#step-1-run-your-application}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```bash
dotnet run
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```bash
node server.js
```

  </TabItem>

  <TabItem value="java" label="Java">

```bash
mvn spring-boot:run
```

  </TabItem>
</Tabs>

### ステップ 2: AI エンドポイントの確認 {#step-2-check-ai-endpoints}

AI SDK は `/api/reveal/ai/` 配下にエンドポイントを追加します。メタデータステータスエンドポイントをテストします：

```bash
curl http://localhost:5111/api/reveal/ai/metadata/status
```

システムの準備が整った後の期待されるレスポンス：

```json
{
  "status": "Completed",
  "isInitialized": true
}
```

:::info コードを入手する

完全なマルチプラットフォームのサンプルが [GitHub](https://github.com/RevealBi/sdk-samples-ai) で公開されています。サーバープラットフォームごとに `aspnet/`、`node/`、`java/` サブフォルダーが用意されています。

:::
