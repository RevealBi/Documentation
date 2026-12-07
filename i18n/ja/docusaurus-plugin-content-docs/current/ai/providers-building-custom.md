---
sidebar_label: カスタムプロバイダーの構築
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# カスタムプロバイダーの構築

組み込みのプロバイダーがない LLM サービスに Reveal SDK AI を接続するには、`IAIProvider` を実装します。プロバイダーは接続アダプターです。名前を付けて登録し、1 つ以上の[プロファイル](providers-overview.md#profiles)を通じて公開します。クライアントが選択するのはプロファイルであり、プロバイダーを直接選択することはありません。Node.js と Java では、プロバイダーは代わりにコールバックとして実装します。[Node.js と Java のコールバック](#nodejs-and-java-callbacks)を参照してください。

## プロバイダーの実装 {#implement-the-provider}

`GetResponseAsync` を実装します。Reveal はプロバイダーを呼び出す前に選択されたプロファイルを解決するため、`request.Settings` にはモデルと呼び出しの設定が含まれます。

```csharp title="MyCustomProvider.cs"
using Reveal.Sdk.AI;

public sealed class MyCustomProvider : IAIProvider
{
    public async Task<AIResponse> GetResponseAsync(
        AIRequest request,
        CancellationToken cancellationToken = default)
    {
        // request.Messages と request.Settings を LLM サービスに送信します。
        var result = await _client.GetResponseAsync(
            request.Messages,
            request.Settings,
            cancellationToken);

        return new AIResponse
        {
            Text = result.Text,
            FinishReason = AIFinishReason.Stop,
            Model = request.Settings.Model
        };
    }
}
```

| `AIRequest` のプロパティ | 説明 |
|---|---|
| `Messages` | ロールを含む会話のメッセージ。 |
| `Settings` | モデルを含む、完全に解決されたプロファイルの設定。 |
| `Intent` | リクエストを開始した SDK のワークフロー。[インテント](intents.md)を参照してください。 |
| `ResponseFormat` | テキストと JSON のどちらの出力が要求されているか。 |
| `UserContext` | 呼び出し元のユーザー、またはバックグラウンド処理の場合はシステムユーザー。 |

生成された `Text` を含む `AIResponse` を返します。サービスが報告する場合は、`FinishReason`、`Model`、`AITokenUsage` も含めてください。

ユーザーメッセージには `StablePrefixLength` を含めることができます。これは、その `Content` の先頭のうち、リクエストごとに変わらない部分 (プロンプトの指示とスキーマ) の長さを UTF-16 コード単位で示します。ユーザーに見える文字数ではなく、`string.Length` や `Substring` と同じ数え方です。これは明示的なプロンプトキャッシュを備えたサービス向けのヒントで、そのプレフィックスをキャッシュポイントとして指定できます。プレフィックスを自動的にキャッシュするサービスや、キャッシュを行わないサービスでは無視してかまいません。

## 接続とプロファイルの登録 {#register-the-connection-and-profile}

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .AddProvider<MyCustomProvider>("my-service")
    .AddProfile("my-service-default", profile =>
    {
        profile.Provider = "my-service";
        profile.Model = "my-model";
        profile.DisplayName = "My service";
        profile.Temperature = 0.2;
    })
    .SetDefaultProfile("my-service-default");
```

:::tip

プロバイダーの実装内にモデル名を保持しないでください。1 つのプロバイダーで複数のプロファイルを処理できます。解決済みのモデルと生成の設定は `request.Settings` から読み取ります。

:::

## Node.js と Java のコールバック {#nodejs-and-java-callbacks}

Node.js と Java では、カスタムプロバイダーはアプリケーション内のコールバックとして実装します。`providers` で種類を `Custom` にして接続を宣言し、プロファイルからその接続を参照して、接続と同じ名前でコールバックを登録します。

<Tabs groupId="code" queryString>
  <TabItem value="node" label="Node.js" default>

コールバックは、接続の名前をキーとして `callbacks.aiProvider` ディクショナリに登録します：

```javascript title="server.js"
const revealAI = require('reveal-sdk-node-ai');

const aiPlugin = revealAI.withOptions({
    defaultProfile: 'my-service-default',
    providers: {
        'my-service': { type: 'Custom' }
    },
    profiles: {
        'my-service-default': {
            provider: 'my-service',
            model: 'my-model',
            displayName: 'My service',
            temperature: 0.2
        }
    },
    callbacks: {
        aiProvider: {
            'my-service': async (request, userContext) => {
                // request.messages と request.settings を LLM サービスに送信します。
                const result = await client.getResponse(request.messages, request.settings);

                return {
                    text: result.text,
                    finishReason: 'Stop',
                    usage: { inputTokens: result.inputTokens, outputTokens: result.outputTokens },
                    model: request.settings.model
                };
            }
        }
    }
});
```

コールバックは解析済みのリクエストを受け取り、レスポンスのオブジェクト、またはその Promise を返します。

  </TabItem>

  <TabItem value="java" label="Java">

`AIProviderCallback` を実装し、`aiProvider:<name>` というキーでコールバックのマップに追加して `RevealAIPlugin.withOptions` に渡します：

```java title="Application.java"
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import io.revealbi.ai.AIProviderCallback;
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

ObjectMapper mapper = new ObjectMapper();

RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .addProvider("my-service", Map.of("type", "Custom"))
        .addProfile("my-service-default", Map.of(
                "provider", "my-service",
                "model", "my-model",
                "displayName", "My service",
                "temperature", 0.2))
        .defaultProfile("my-service-default")
        .build();

AIProviderCallback myService = request -> {
    // request.get("messages") と request.get("settings") を LLM サービスに送信します。
    MyResult result = client.getResponse(request.get("messages"), request.get("settings"));

    ObjectNode response = mapper.createObjectNode();
    response.put("text", result.text());
    response.put("finishReason", "Stop");
    response.putObject("usage")
            .put("inputTokens", result.inputTokens())
            .put("outputTokens", result.outputTokens());
    response.put("model", request.path("settings").path("model").asText());
    return response;
};

IRevealServer revealServer = new RevealServerBuilder()
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions, Map.of("aiProvider:my-service", myService)))
        .build();
```

`getResponse` はリクエストを Jackson の `JsonNode` として受け取り、レスポンスも `JsonNode` として返します。例外が発生すると、その AI 呼び出しは失敗します。

  </TabItem>
</Tabs>

対応する `providers` のエントリがないコールバックも使用できます。その場合は、コールバックの名前が接続の名前になります。Node.js で `callbacks.aiProvider` に単一の関数を指定した場合、または Java で `aiProvider` キーを使用した場合、そのコールバックは `custom` という名前の接続を処理します。

### リクエスト {#request}

| プロパティ | 型 | 説明 |
|---|---|---|
| `messages` | array | 会話のメッセージ。各メッセージは厳密に `{ role, content }` の形で、`role` は `system`、`user`、`assistant` のいずれかです。そのまま LLM クライアントに渡せます。 |
| `settings` | object | プロファイルから解決された設定: `model`、`temperature`、`maxOutputTokens`、`topP`、`reasoningEffort`、`seed`、`additionalProperties`。プロファイルで設定されていない項目は `null` です。 |
| `responseFormat` | string | `"text"` または `"json"`。 |
| `intent` | string | リクエストを開始した SDK のワークフロー。[インテント](intents.md)を参照してください。 |
| `userContext` | object | 呼び出し元のユーザー (`{ userId, properties }`)、または `null`。 |
| `stablePrefixLengths` | array | 省略可能。各メッセージの[安定したプレフィックス](#implement-the-provider)の長さで、`messages` と同じ順序でメッセージごとに 1 つのエントリ (数値または `null`) を持ちます。安定したプレフィックスを持つメッセージがある場合にのみ含まれます。 |

`stablePrefixLengths` には、Node.js では `reveal-sdk-node-ai` 1.3.0 以降、Java では `reveal-sdk-ai` 1.3.0 以降が必要です。長さは JavaScript の `length` や Java の `String.length()` と同じく UTF-16 コード単位で数えられます。LLM の API によっては未知のメッセージプロパティを拒否するため、このヒントはメッセージの中ではなく、メッセージとは別に渡されます。

### レスポンス {#response}

| プロパティ | 型 | 説明 |
|---|---|---|
| `text` | string | **必須。** 生成されたテキスト。`text` がないか空の場合、その AI 呼び出しは失敗します。 |
| `finishReason` | string | `Stop`、`Length`、`ContentFilter`、`Other` のいずれか。既定値は `Stop` です。 |
| `rawFinishReason` | string | サービス固有の終了理由。`finishReason` が `Other` の場合に設定します。 |
| `usage` | object | サービスが報告する場合は `{ inputTokens, outputTokens }`。 |
| `model` | string | リクエストを処理したモデル。 |

### 従来のコールバックの仕様 {#legacy-callback-contract}

以前の `defaultProvider` と `settings` オプションでプラグインを構成し、`providers`、`profiles`、`intents`、`defaultProfile`、`dynamicProfiles` のいずれも使用していないアプリケーションでは、従来の仕様が引き続き使用されます。この仕様は非推奨で、コールバックはメッセージのロール、プロファイルの設定、`stablePrefixLengths` を受け取りません：

- Node.js では、コールバックは `(userContext, message) => Promise<string>` です。`message` は JSON 文字列のリクエストで、コールバックはレスポンスを JSON 文字列として返します。
- Java では、コールバックは `RevealPluginCallback` を実装し、その `invoke(userContext, message)` がレスポンスの JSON を `CompletableFuture<String>` として返します。
- リクエストは `{ "Prompt", "Intent", "UserContext", "Model" }` で、会話全体が 1 つの `Prompt` 文字列に含まれます。
- レスポンスは `{ "content", "finishReason", "usage", "model" }` です。`finishReason` は `Stop`、`Length`、`ContentFilter` のいずれかで、`usage` は `{ "inputTokens", "outputTokens" }` です。

従来のコールバックを現在の仕様に移行するには、`providers` と `profiles` を宣言し、コールバックがリクエストのオブジェクトを受け取って `text` を含むレスポンスを返すように変更します。

## 既存のプロバイダーの移行 {#migrating-existing-providers}

`SendPromptAsync(ProviderRequest)` は互換性のために一時的に残されています。新しいプロバイダーでは `GetResponseAsync(AIRequest)` を実装してください。メッセージのロールが保持され、プロファイルで解決された設定を受け取ります。従来の `Name` プロパティは選択には使用されなくなりました。`AddProvider` に渡す名前で接続が識別されます。
