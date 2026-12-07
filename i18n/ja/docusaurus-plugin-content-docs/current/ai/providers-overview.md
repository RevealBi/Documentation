---
sidebar_label: 概要
---

# AI プロバイダーとプロファイル

Reveal SDK AI は、**プロバイダー接続**と**プロファイル**を分離しています。プロバイダーは、LLM サービスの資格情報とエンドポイントの詳細を保持します。プロファイルはクライアントが選択する設定で、プロバイダーを参照し、モデルと生成設定を指定します。これにより、資格情報やモデル識別子をクライアントに公開することなく、複数のプロファイルで 1 つのプロバイダー接続を共有できます。

## プロバイダー {#providers}

各 LLM 接続を一意の名前で登録します。組み込みの拡張メソッドは一般的な接続を登録し、カスタム接続は `AddProvider` を使用します。

| プロバイダー | ASP.NET NuGet | 登録名 | 拡張メソッド |
|---|---|---|---|
| [OpenAI](providers-openai.md) | `Reveal.Sdk.AI.OpenAI` | `openai` | `.AddOpenAI()` |
| [Azure OpenAI](providers-azure-openai.md) | `Reveal.Sdk.AI.AzureOpenAI` | `azure-openai` | `.AddAzureOpenAI()` |
| [Anthropic](providers-anthropic.md) | `Reveal.Sdk.AI.Anthropic` | `anthropic` | `.AddAnthropic()` |
| [Google Gemini](providers-google-gemini.md) | `Reveal.Sdk.AI.Google` | `google` | `.AddGoogle()` |

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .AddOpenAI()
    .AddAnthropic();
```

接続設定には、構成またはシークレットマネージャーを使用します：

```json title="appsettings.json"
{
  "RevealAI": {
    "Providers": {
      "openai": { "ApiKey": "<openai-api-key>" },
      "anthropic": { "ApiKey": "<anthropic-api-key>" }
    }
  }
}
```

## プロファイル {#profiles}

プロファイルは、クライアントが利用できるモデルと設定に名前を付けます。`RevealAI:Profiles` または `AddProfile` で定義します。コードで定義したプロファイルは、構成内の同じ名前のプロファイルよりも優先されます。

```json title="appsettings.json"
{
  "RevealAI": {
    "DefaultProfile": "fast",
    "Profiles": {
      "fast": {
        "Provider": "openai",
        "Model": "gpt-4.1-mini",
        "DisplayName": "Fast",
        "Description": "Fast answers for everyday analysis",
        "Temperature": 0.2,
        "MaxOutputTokens": 2048
      },
      "premium": {
        "Provider": "anthropic",
        "Model": "claude-sonnet-4-5",
        "DisplayName": "Premium"
      }
    }
  }
}
```

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .AddOpenAI()
    .AddAnthropic()
    .AddProfile("fast", p =>
    {
        p.Provider = "openai";
        p.Model = "gpt-4.1-mini";
        p.DisplayName = "Fast";
        p.Temperature = 0.2;
    })
    .AddProfile("premium", p =>
    {
        p.Provider = "anthropic";
        p.Model = "claude-sonnet-4-5";
        p.DisplayName = "Premium";
    })
    .SetDefaultProfile("fast");
```

| プロパティ | 必須 | 説明 |
|---|---|---|
| `Provider` | はい | 登録済みのプロバイダー接続名。 |
| `Model` | はい | モデル ID または Azure OpenAI のデプロイ名。 |
| `DisplayName`、`Description` | いいえ | モデル選択 UI 向けにクライアントに表示されるテキスト。 |
| `Temperature`、`MaxOutputTokens`、`TopP`、`ReasoningEffort`、`Seed` | いいえ | 生成設定。 |
| `AdditionalProperties` | いいえ | プロバイダー固有の呼び出し設定。 |

### デフォルトプロファイルとインテントのルーティング {#default-profile-and-intent-routing}

`DefaultProfile` は、プロファイルが要求されず、インテントがマップされていない場合に使用されます。プロファイルが 1 つだけ存在する場合、Reveal はそれをデフォルトで使用します。

Reveal が行う各 AI 呼び出しには、`generation-build-report` のようにそのワークフローを示す[インテント](intents.md)がタグ付けされます。`MapIntent` でワークフローをプロファイルに固定できます。インテントのマッピングは、クライアントが要求したプロファイルよりも優先されます。[インテント](intents.md)には、すべてのインテントと、ASP.NET、Node.js、Java でのマッピング方法が記載されています。

```csharp
builder.Services.AddRevealAI()
    .AddOpenAI()
    .AddAnthropic()
    .AddProfile("default", p => { p.Provider = "openai"; p.Model = "gpt-4.1-mini"; })
    .AddProfile("dashboard-generation", p => { p.Provider = "anthropic"; p.Model = "claude-sonnet-4-5"; })
    .SetDefaultProfile("default")
    .MapIntent(Intents.GenerationBuildReport, "dashboard-generation");
```

サーバーは、現在のユーザーに許可されたプロファイルを `GET /api/reveal/ai/profiles` で公開します。レスポンスには、プロファイル名、表示情報、デフォルトかどうかが含まれますが、プロバイダー接続やモデル ID は含まれません。

### 互換性 {#compatibility}

`DefaultProvider` とプロバイダーレベルのモデル設定は互換性のために残されていますが、非推奨です。組み込みプロバイダーのみを登録している既存のアプリケーションは引き続き動作します。Reveal は、そのプロバイダーの登録名（例: `openai`）を名前とするプロファイルを作成します。新しいアプリケーションでは、`DefaultProfile` と明示的なプロファイルを使用してください。

## カスタムプロバイダー {#custom-providers}

サポートされていないサービスと統合するには、[カスタムプロバイダーを構築](providers-building-custom.md)し、接続を登録してから、それを参照するプロファイルを追加します。
