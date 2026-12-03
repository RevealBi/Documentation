---
sidebar_label: カスタムプロバイダーの構築
---

# カスタムプロバイダーの構築

組み込みのプロバイダーがない LLM サービスに Reveal SDK AI を接続するには、`IAIProvider` を実装します。プロバイダーは接続アダプターです。名前を付けて登録し、1 つ以上の[プロファイル](providers-overview.md)を通じて公開します。クライアントが選択するのはプロファイルであり、プロバイダーを直接選択することはありません。

## プロバイダーの実装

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

`providers` と `profiles` オプションで登録した Node.js と Java のカスタムプロバイダーのコールバックは、各メッセージを厳密に `{ role, content }` の形で受け取るため、メッセージをそのまま LLM クライアントに渡せます。ヒントはメッセージとは別に、`stablePrefixLengths` として渡されます。これはメッセージごとに 1 つのエントリ (数値または `null`) を持つ配列で、安定したプレフィックスを持つメッセージがある場合にのみ含まれます。`stablePrefixLengths` には、Node.js では `reveal-sdk-node-ai` 1.3.0 以降、Java では `reveal-sdk-ai` 1.3.0 以降が必要です。以前の `defaultProvider` と `settings` オプションで設定したコールバックは、引き続きヒントを含まない従来のリクエストペイロードを受け取ります。

## 接続とプロファイルの登録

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

## 既存のプロバイダーの移行

`SendPromptAsync(ProviderRequest)` は互換性のために一時的に残されています。新しいプロバイダーでは `GetResponseAsync(AIRequest)` を実装してください。メッセージのロールが保持され、プロファイルで解決された設定を受け取ります。従来の `Name` プロパティは選択には使用されなくなりました。`AddProvider` に渡す名前で接続が識別されます。
