---
sidebar_label: Anthropic
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Anthropic プロバイダー

Anthropic プロバイダーは、Reveal SDK AI を Anthropic の Claude モデルと統合し、Claude ファミリーの AI アシスタントへのアクセスを提供します。

## インストール

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Anthropic プロバイダーの NuGet パッケージをインストールします：

```bash
dotnet add package Reveal.Sdk.AI.Anthropic
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Anthropic プロバイダーは `reveal-sdk-node-ai` に含まれているため、追加のパッケージは不要です：

```bash npm2yarn
npm install reveal-sdk-node-ai
```

  </TabItem>

  <TabItem value="java" label="Java">

Anthropic プロバイダーは `reveal-sdk-ai` に含まれているため、基本の AI アーティファクト以外に追加の依存関係は不要です：

```xml title="pom.xml"
<dependency>
  <groupId>io.revealbi</groupId>
  <artifactId>reveal-sdk-ai</artifactId>
  <version>1.0.6-SNAPSHOT</version>
</dependency>
```

  </TabItem>
</Tabs>

## 設定

### 基本セットアップ

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

`Program.cs` で Anthropic プロバイダーを追加します：

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddReveal();

builder.Services.AddRevealAI()
    .AddAnthropic(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:Anthropic:ApiKey"];
    });

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Anthropic の設定を `settings` オブジェクトの `anthropic` キーに渡します：

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');

const aiSettings = {
    anthropic: {
        ApiKey: process.env.ANTHROPIC_API_KEY,
        Model: 'claude-sonnet-4-5'
    }
};

const revealOptions = {
    plugins: [
        revealAI.withOptions({
            defaultProvider: 'anthropic',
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

Anthropic の設定を `settings` マップの `anthropic` キーに渡し、プラグインを登録します：

```java title="Application.java"
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

Map<String, Object> aiSettings = Map.of(
        "anthropic", Map.of(
                "ApiKey", System.getenv("ANTHROPIC_API_KEY"),
                "Model", "claude-sonnet-4-5"));

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "anthropic",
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

プロバイダーは `RevealAI:Anthropic` 設定セクションに自動的にバインドされます：

```json title="appsettings.json"
{
  "RevealAI": {
    "Anthropic": {
      "ApiKey": "sk-ant-your-api-key-here",
      "Model": "claude-opus-4-1",
      "MaxTokens": 4096
    }
  }
}
```

設定バインディングを使用する場合、コードでのオプション設定は不要です：

```csharp
builder.Services.AddRevealAI()
    .AddAnthropic();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js は `appsettings.json` にバインドしません。設定は環境変数、シークレットマネージャー、またはローカルの設定ファイルから読み込み、インラインで渡します：

```javascript title="server.js"
const aiSettings = {
    anthropic: {
        ApiKey: process.env.ANTHROPIC_API_KEY,
        Model: 'claude-opus-4-1',
        MaxTokens: 4096
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

Java は `appsettings.json` にバインドしません。設定は環境変数、シークレットマネージャー、またはローカルの設定ファイルから読み込み、インラインで渡します：

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "anthropic", Map.of(
                "ApiKey", System.getenv("ANTHROPIC_API_KEY"),
                "Model", "claude-opus-4-1",
                "MaxTokens", 4096));
```

  </TabItem>
</Tabs>

## オプション

オプション名はすべてのサーバープラットフォームで共通です。ASP.NET では厳密に型指定された `options` オブジェクトに設定し、Node.js と Java では `anthropic` 設定マップのキーとして設定します。

| プロパティ | 型 | デフォルト | 説明 |
|----------|------|---------|-------------|
| `ApiKey` | `string` | `""` | **必須。** Anthropic API キー。 |
| `Model` | `string` | `"claude-opus-4-1"` | 使用する Claude モデル。 |
| `MaxTokens` | `int` | `4096` | レスポンスで生成するトークンの最大数。 |
| `PromptCaching` | `bool` | `true` | 各プロンプトの静的な部分をキャッシュし、後続のリクエストが入力料金のごく一部で再利用できるようにします。[プロンプトキャッシュ](#prompt-caching)を参照してください。 |

## プロンプトキャッシュ {#prompt-caching}

AI SDK が送信するプロンプトの多くは、静的な部分（指示、使用するテーブルのスキーマ、日付のルール）から始まります。`PromptCaching` がオン（デフォルト）の場合、プロバイダーはその部分の終わりを Anthropic のキャッシュポイントとして指定します。後続のリクエストの同じステップでは、Anthropic がキャッシュを保持している間、それを Anthropic のキャッシュから再利用できる場合があります。チャットの次のターンや、同じテーブルを使用する他のユーザーのチャットがこれに該当します。キャッシュの保持期間は 5 分で、再利用されるたびに更新されます。この時間はキャッシュを書き込む、または読み取るリクエストの開始時点から数えられるため、レスポンスの生成にかかる時間も含まれます。再利用は保証されません。静的な部分が同一である必要があり、Anthropic はモデルの最小長より短い部分をキャッシュしません（例：Claude Sonnet 5.5 では 512 トークン、Claude Haiku 4.5 では 4,096 トークン）。キャッシュエントリは Anthropic のワークスペース間で共有されないため、異なる Anthropic アカウントを使用する BYOK（Bring Your Own Key）接続どうしでは、互いのエントリは再利用されません。チャットのターンとして送信される会話（確認の質問への回答）は、代わりに最後のブロックまでキャッシュされ、その会話の次のターンで再利用できます。静的な部分を持たない単発のプロンプト（メタデータのエンリッチメント、データソースのランク付け）はキャッシュされません。書き込みの料金を支払っても、読み取られることがないためです。

**コスト。** Anthropic は、キャッシュの書き込みを入力料金の 1.25 倍で請求します。キャッシュの読み取り料金はモデルによって異なり、ほとんどのモデルでは入力料金の 0.1 倍、Claude Sonnet 5.5 と Opus 5.5 では 0.05 倍です。いずれの場合も、5 分以内に 1 回読み取られた静的な部分は、その時点で書き込みの料金を回収しています。`claude-sonnet-5-5` を使用し、キャッシュがウォームな状態でダッシュボードのリクエストと 3 ターンのチャットを繰り返したあるベンチマークでは、モデルへの呼び出しの 4 分の 3 がキャッシュから読み取りました。キャッシュによって送信されるトークンの数は変わらず、変わるのはその課金方法だけです。Claude Sonnet 5.5 の料金では、入力コストはキャッシュを使用しない同じ入力より 23% 少なくなりました。出力は影響を受けないため、これらの呼び出し全体のコスト（入力と出力）は 12% 減少しました。実際の削減効果はワークロードによって異なります。

**オフにする場合。** 同じ種類のリクエストが 5 分以内に再び送信されることがほとんどない場合（ユーザーが少なく分散している場合や、リクエストごとにテーブルが異なる場合）、静的な部分の大半は書き込まれても読み取られることがなく、書き込みのたびに、書き込んだ部分について通常の入力より 4 分の 1 多いコストがかかります。静的な部分がプロンプトの約 40% を占めていたベンチマークのワークロードでは、キャッシュをオフにした場合より入力コストが約 10% 増加しました。プロンプトに占める静的な部分の割合が大きいほど追加コストは高くなり、最大で 25% になります。`PromptCaching` をオフにすると、リクエストは Anthropic のキャッシュへの書き込みも読み取りも行いません。この設定は、開発者が登録する Anthropic 接続に適用されます。BYOK の Anthropic 接続ではこの設定は公開されておらず、常にデフォルトが使用されます。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .AddAnthropic(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:Anthropic:ApiKey"];
        options.PromptCaching = false;
    });
```

設定ファイルを使用する場合は、接続のセクション（`RevealAI:Providers:anthropic`、または[設定ファイルの使用](#using-a-configuration-file)で示した従来の `RevealAI:Anthropic` セクション）で `PromptCaching` を `false` に設定します。カスタム名で登録した接続の場合は、`RevealAI:Providers:<name>` を使用します。両方のセクションで設定されている場合は、`RevealAI:Providers:anthropic` が優先されます。

  </TabItem>

  <TabItem value="node" label="Node.js">

`providers` の Anthropic 接続で `promptCaching` を `false` に設定します：

```javascript title="server.js"
revealAI.withOptions({
    providers: {
        anthropic: { type: 'Anthropic', apiKey: process.env.ANTHROPIC_API_KEY, promptCaching: false }
    },
    profiles: {
        default: { provider: 'anthropic', model: 'claude-sonnet-4-5' }
    },
    defaultProfile: 'default'
});
```

従来の `defaultProvider` と `settings` オプションを使用する場合は、代わりに `anthropic` の設定で指定します：

```javascript title="server.js"
// 従来の構成: defaultProvider と settings
const aiSettings = {
    anthropic: {
        ApiKey: process.env.ANTHROPIC_API_KEY,
        PromptCaching: false
    }
};
```

プラグインのオプションに `providers`、`profiles`、`intents`、`defaultProfile`、`dynamicProfiles` のいずれかが含まれると、従来の `settings` は無視されます。その場合は、`providers` のエントリで `promptCaching` を設定してください。

  </TabItem>

  <TabItem value="java" label="Java">

`addProvider` の Anthropic 接続で `promptCaching` を `false` に設定します：

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .addProvider("anthropic", Map.of(
                "type", "Anthropic",
                "apiKey", System.getenv("ANTHROPIC_API_KEY"),
                "promptCaching", false))
        .addProfile("default", Map.of("provider", "anthropic", "model", "claude-sonnet-4-5"))
        .defaultProfile("default")
        .build();
```

従来の `defaultProvider` と `settings` オプションを使用する場合は、代わりに `anthropic` の設定で指定します：

```java title="Application.java"
// 従来の構成: defaultProvider と settings
Map<String, Object> aiSettings = Map.of(
        "anthropic", Map.of(
                "ApiKey", System.getenv("ANTHROPIC_API_KEY"),
                "PromptCaching", false));
```

プラグインのオプションで `addProvider`、`addProfile`、`mapIntent`、`defaultProfile`、`addDynamicProfile` のいずれかを使用すると、従来の `settings` は無視されます。その場合は、`addProvider` のエントリで `promptCaching` を設定してください。

  </TabItem>
</Tabs>

トークン使用量の記録では、キャッシュの書き込みと読み取りが `InputTokens` に含まれます。`CachedInputTokens` には読み取りが格納されます。

## 利用可能なモデル

Anthropic はいくつかの Claude モデルを提供しています。一般的に使用されるモデルは以下の通りです：

| モデル | 説明 |
|-------|-------------|
| `claude-opus-4-1` | 複雑なタスクに最も高い能力を持つモデル（デフォルト） |
| `claude-sonnet-4-5` | パフォーマンスと速度のバランスが取れたモデル |
| `claude-haiku-3-5` | 最も高速でコスト効率の良いモデル |

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .AddAnthropic(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:Anthropic:ApiKey"];
        options.Model = "claude-sonnet-4-5";
        options.MaxTokens = 8192;
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
const aiSettings = {
    anthropic: {
        ApiKey: process.env.ANTHROPIC_API_KEY,
        Model: 'claude-sonnet-4-5',
        MaxTokens: 8192
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
Map<String, Object> aiSettings = Map.of(
        "anthropic", Map.of(
                "ApiKey", System.getenv("ANTHROPIC_API_KEY"),
                "Model", "claude-sonnet-4-5",
                "MaxTokens", 8192));
```

  </TabItem>
</Tabs>

## API キーの取得

1. [console.anthropic.com](https://console.anthropic.com) でアカウントを作成します
2. コンソールで **API Keys** に移動します
3. 新しい API キーを作成します
4. User Secrets または環境変数を使用して安全に保管します

:::danger API キーをコミットしないでください

API キーをソースコントロールにコミットしないでください。常に環境変数、User Secrets、または安全なキー管理サービスを使用してください。

:::
