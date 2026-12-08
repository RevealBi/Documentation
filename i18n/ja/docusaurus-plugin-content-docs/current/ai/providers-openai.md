---
sidebar_label: OpenAI
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenAI プロバイダー

OpenAI プロバイダーは、Reveal SDK AI を OpenAI のチャット補完 API と統合し、GPT-4.1、GPT-4o、および o3 や o4 などの推論モデルへのアクセスを可能にします。

## インストール {#installation}

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

OpenAI プロバイダーの NuGet パッケージをインストールします：

```bash
dotnet add package Reveal.Sdk.AI.OpenAI
```

  </TabItem>

  <TabItem value="node" label="Node.js">

OpenAI プロバイダーは `reveal-sdk-node-ai` に含まれているため、追加のパッケージは不要です：

```bash npm2yarn
npm install reveal-sdk-node-ai
```

  </TabItem>

  <TabItem value="java" label="Java">

OpenAI プロバイダーは `reveal-sdk-ai` に含まれているため、ベースの AI アーティファクト以外に追加の依存関係は不要です：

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

`Program.cs` で OpenAI プロバイダーを追加します：

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddReveal();

builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:OpenAI:ApiKey"];
    });

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`settings` オブジェクトの `openai` キーで OpenAI の設定を渡します：

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');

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

const app = express();
app.use('/', reveal(revealOptions));
app.listen(5111);
```

  </TabItem>

  <TabItem value="java" label="Java">

`settings` マップの `openai` キーで OpenAI の設定を渡し、プラグインを登録します：

```java title="Application.java"
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", System.getenv("OPENAI_API_KEY"),
                "Model", "gpt-4.1"));

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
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

プロバイダーは `RevealAI:OpenAI` 設定セクションに自動的にバインドされます：

```json title="appsettings.json"
{
  "RevealAI": {
    "OpenAI": {
      "ApiKey": "sk-your-api-key-here",
      "Model": "gpt-4.1",
      "Temperature": 0.0,
      "MaxTokens": 4096
    }
  }
}
```

設定バインディングを使用する場合、コードでのオプション設定は不要です：

```csharp
builder.Services.AddRevealAI()
    .AddOpenAI();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js は `appsettings.json` にバインドしません。環境変数、シークレット マネージャー、またはローカルの設定ファイルから設定を読み込み、インラインで渡します：

```javascript title="server.js"
const aiSettings = {
    openai: {
        ApiKey: process.env.OPENAI_API_KEY,
        Model: 'gpt-4.1',
        Temperature: 0.0,
        MaxTokens: 4096
    }
};

revealAI.withOptions({
    defaultProvider: 'openai',
    settings: aiSettings
});
```

  </TabItem>

  <TabItem value="java" label="Java">

Java は `appsettings.json` にバインドしません。環境変数、シークレット マネージャー、またはローカルの設定ファイルから設定を読み込み、インラインで渡します：

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", System.getenv("OPENAI_API_KEY"),
                "Model", "gpt-4.1",
                "Temperature", 0.0,
                "MaxTokens", 4096));
```

  </TabItem>
</Tabs>

## オプション {#options}

すべてのサーバー プラットフォームで同じオプション名を使用します。ASP.NET では厳密に型指定された `options` オブジェクトに設定し、Node.js と Java では `openai` 設定マップのキーとして設定します。

| プロパティ | 型 | デフォルト | 説明 |
|----------|------|---------|-------------|
| `ApiKey` | `string` | `""` | **必須。** OpenAI API キー。 |
| `Model` | `string` | `"gpt-4.1"` | チャット補完に使用するモデル。 |
| `Temperature` | `float?` | `0.0` | ランダム性を制御（0.0 〜 2.0）。低い値ほど決定論的です。 |
| `MaxTokens` | `int?` | `4096` | レスポンスで生成するトークンの最大数。 |
| `TopP` | `float?` | `1.0` | Nucleus サンプリングパラメータ。 |
| `Endpoint` | `string` | `""` | カスタムエンドポイント URL。OpenAI 互換 API に使用します。 |
| `ReasoningEffort` | `string?` | `null` | 推論モデル（o3、o4 など）の推論努力レベル。 |
| `PromptCaching` | `bool` | `true` | gpt-5.6 以降で、各プロンプトの静的な部分をキャッシュし、後続のリクエストが入力料金のごく一部で再利用できるようにします。[プロンプトキャッシュ](#prompt-caching)を参照してください。 |

## プロンプトキャッシュ {#prompt-caching}

AI SDK が送信するプロンプトの多くは、静的な部分（指示、使用するテーブルのスキーマ、日付のルール）から始まります。gpt-5.6 以降のモデルで `PromptCaching` がオン（デフォルト）の場合、プロバイダーはその部分の終わりに OpenAI のキャッシュ ブレークポイントを配置します。後続のリクエストの同じステップでは、OpenAI がキャッシュを保持している間（デフォルトで少なくとも 30 分）、それを OpenAI のキャッシュから再利用できる場合があります。チャットの次のターンや、同じテーブルを使用する他のユーザーのチャットがこれに該当します。再利用は保証されません。静的な部分が同一である必要があり、OpenAI は 1,024 トークン未満のプロンプトをキャッシュしません。また、ヒットするかどうかは OpenAI のキャッシュの可用性とルーティングにも左右されます。キャッシュエントリは OpenAI の組織間や処理リージョン間で共有されないため、異なる OpenAI アカウントを使用する BYOK（Bring Your Own Key）接続どうしでは、互いのエントリは再利用されません。プロンプトの残りの部分は通常の入力として課金されます。静的な部分を持たない単発のプロンプト（メタデータのエンリッチメント、データソースのランク付け）はキャッシュされません。書き込みの料金を支払っても、読み取られることがないためです。確認の質問への回答もキャッシュされません。そのキャッシュ対象の部分には会話のそれまでのターンが含まれますが、次のターンではやり取りが 1 回分長くなるため、やはり読み取られることがないためです。

**コスト。** OpenAI は、キャッシュの書き込みを入力料金の 1.25 倍で請求します。キャッシュの読み取り料金はモデルによって異なり、gpt-5.6 以降のほとんどのモデルでは入力料金の 0.1 倍です。そのため、これらのモデルでは、1 回読み取られた静的な部分は、その時点で書き込みの料金を回収しています。`gpt-5.6-luna` を使用し、キャッシュがウォームな状態でダッシュボードのリクエストを繰り返したあるベンチマークでは、71 件のリクエストのうち 61 件がキャッシュから読み取り、推定入力コストはキャッシュを使用しないベースラインより約 38% 低くなりました。実際の削減効果はワークロードによって異なります。

**オフにする場合。** 同じ種類のリクエストが 30 分以内に再び送信されることがほとんどない場合（ユーザーが少なく分散している場合や、リクエストごとにテーブルが異なる場合）、静的な部分の大半は書き込まれても読み取られることがなく、書き込みのたびに、書き込んだ部分について通常の入力より 4 分の 1 多いコストがかかります。静的な部分がプロンプトの約 40% を占めていたベンチマークのワークロードでは、キャッシュをオフにした場合より入力が約 11% 増加しました。プロンプトに占める静的な部分の割合が大きいほど追加コストは高くなり、最大で 25% になります。`PromptCaching` をオフにすると、gpt-5.6 以降のリクエストはキャッシュへの書き込みも読み取りも行いません。この設定は、開発者が登録する OpenAI 接続に適用されます。BYOK の OpenAI 接続ではこの設定は公開されておらず、常にデフォルトが使用されます。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:OpenAI:ApiKey"];
        options.PromptCaching = false;
    });
```

設定ファイルを使用する場合は、接続のセクション（`RevealAI:Providers:openai`、または[設定ファイルの使用](#using-a-configuration-file)で示した従来の `RevealAI:OpenAI` セクション）で `PromptCaching` を `false` に設定します。カスタム名で登録した接続の場合は、`RevealAI:Providers:<name>` を使用します。

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
const aiSettings = {
    openai: {
        ApiKey: process.env.OPENAI_API_KEY,
        PromptCaching: false
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", System.getenv("OPENAI_API_KEY"),
                "PromptCaching", false));
```

  </TabItem>
</Tabs>

以前のモデル（gpt-4.1、gpt-5.5 以前）は、繰り返されるプロンプトの先頭を追加コストなしで自動的に再利用し、この設定を無視します。`Endpoint` が OpenAI のプロンプトキャッシュ用フィールドを拒否するゲートウェイまたはデプロイメントを指しており、それらのフィールド名を含む 400 または 422 エラーが返された場合、プロバイダーはベストエフォートの互換性フォールバックとして、それらのフィールドを除いて呼び出しを再送信します。`PromptCaching` をオフにしてもこのエラーは回避できません。gpt-5.6 以降のモデルでは、プロバイダーは引き続きキャッシュ モードのフィールドを送信するためです。フォールバックが発生すると、プロバイダーは接続が再作成されるまでそのモデルに対してこれらのフィールドの送信を停止し、警告をログに記録します。その後のリクエストにはエンドポイントのデフォルトのキャッシュ動作が適用されます。リクエストを OpenAI に転送するエンドポイントの場合、これには OpenAI の暗黙的なキャッシュとその書き込み料金が含まれる可能性があります。トークン使用量の記録では、キャッシュの読み取りが `CachedInputTokens` に計上されます。

## 推論モデル {#reasoning-models}

プロバイダーは推論モデル（o1、o3、o4、gpt-5）を自動的に検出し、動作を調整します：

- 推論モデルでは Temperature が無効化されます
- `ReasoningEffort` オプションで推論努力を設定できます

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:OpenAI:ApiKey"];
        options.Model = "o3";
        options.ReasoningEffort = "Medium";
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
const aiSettings = {
    openai: {
        ApiKey: process.env.OPENAI_API_KEY,
        Model: 'o3',
        ReasoningEffort: 'Medium'
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", System.getenv("OPENAI_API_KEY"),
                "Model", "o3",
                "ReasoningEffort", "Medium"));
```

  </TabItem>
</Tabs>

## カスタムエンドポイント {#custom-endpoints}

OpenAI 互換 API（ローカルモデルサーバーなど）を使用している場合、カスタムエンドポイントを指定できます：

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = "your-api-key";
        options.Endpoint = "https://your-custom-endpoint.com/v1";
        options.Model = "your-model-name";
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
const aiSettings = {
    openai: {
        ApiKey: 'your-api-key',
        Endpoint: 'https://your-custom-endpoint.com/v1',
        Model: 'your-model-name'
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", "your-api-key",
                "Endpoint", "https://your-custom-endpoint.com/v1",
                "Model", "your-model-name"));
```

  </TabItem>
</Tabs>

:::danger API キーをコミットしないでください

API キーをソースコントロールにコミットしないでください。常に環境変数、User Secrets、または安全なキー管理サービスを使用してください。

:::
