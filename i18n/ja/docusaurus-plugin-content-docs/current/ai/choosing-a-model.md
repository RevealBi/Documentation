---
sidebar_label: モデルの選択
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# モデルの選択

Reveal SDK AI は、[サポートされているプロバイダー](providers-overview.md)とそれぞれが提供するモデルで動作します。モデルの選択は、ユーザーに提供する AI 機能の品質、速度、コストを左右する最も大きな要因です。このページでは、Reveal が継続的に実施しているベンチマークに基づいて、フラッグシップのクラウドモデルとセルフホスト型のローカルモデルという具体的な推奨事項を示します。

## モデルに求められる処理 {#what-the-model-has-to-do}

Reveal はモデルに対して、性質が大きく異なる 2 種類の処理を求めます。一方が得意なモデルが、もう一方も得意であるとは限りません。

- **ダッシュボード生成** — [Chat](sdk-chat.md) エンドポイントは、自然言語のリクエスト（「2023 年の地域別売上を見せて」など）をダッシュボードに変換します。これはより難しいタスクです。モデルは、実在するテーブルやフィールドを参照し、適切なチャートタイプを適用し、フィルターやルールを守った、厳密に構造化された JSON を出力する必要があります。わずかな書式の誤りでも結果全体が失敗します。
- **データインサイト** — [Insights](sdk-insights.md) エンドポイントは、ビジュアライゼーションの背後にあるデータを分析し、要約、統計分析（相関、傾向、平均・標準偏差）、予測を生成します。出力形式はより単純ですが、推論はより自由度が高くなります。

## 推奨フラッグシップモデル {#recommended-flagship-models}

最新の実行結果では、次のモデルが品質とコストのバランスに優れており、主要な商用プロバイダーごとに一般的なユースケース向けの最有力の推奨モデルとなっています。

- **OpenAI GPT 5.6 Luna**（[OpenAI](providers-openai.md)）
- **Claude Haiku 4.5**（[Anthropic](providers-anthropic.md)）
- **Gemini 3.5 Flash**（[Google Gemini](providers-google-gemini.md)）

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
builder.Services.AddRevealAI()
  .AddOpenAI(options =>
  {
    options.ApiKey = builder.Configuration["RevealAI:OpenAI:ApiKey"];
    options.Model = "gpt-5.6-luna";
  });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript title="server.js"
revealAI.withOptions({
  defaultProvider: 'openai',
  settings: {
    openai: {
      ApiKey: process.env.OPENAI_API_KEY,
      Model: 'gpt-5.6-luna'
    }
  }
});
```

  </TabItem>

  <TabItem value="java" label="Java">

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
  "openai", Map.of(
    "ApiKey", System.getenv("OPENAI_API_KEY"),
    "Model", "gpt-5.6-luna"));
```

  </TabItem>
</Tabs>

すべての設定オプションについては、対応するプロバイダーのヘルプページを参照してください。

### 有力な代替モデル {#strong-alternatives}

より複雑なタスクを扱う場合は、ベンチマークで満点を獲得した次のモデルも検討できます。

- **OpenAI GPT 5.6 Sol**（[OpenAI](providers-openai.md)）
- **Claude Opus 4.7**（[Anthropic](providers-anthropic.md)）
- **Claude Opus 4.8**（[Anthropic](providers-anthropic.md)）

:::tip 大規模な推論モデルが常に優れているとは限りません
これらの構造化されたタスクにおいて、専用の推論モデル（**GPT 5.4 Pro** や **GPT 5.5 Pro** など）は、他の高速なフラッグシップモデルよりも**低速で信頼性が低い**場合があります。回答までに非常に長い時間がかかり、タイムアウトも発生しやすくなります。まずは高速なフラッグシップモデルを検討してください。
:::

## 推奨ローカルモデル {#recommended-local-model}

データを自社のインフラ内に保持する必要がある場合や、トークン単位の API コストを回避したい場合は、モデルをローカルで実行し、[カスタムエンドポイント](providers-custom-endpoints.md)を通じて OpenAI プロバイダーをそこに向けることができます。

**Gemma 4 26B（`gemma-4-26b-a4b-it`）を使用してください。** ローカルホスト型モデルの中で、両方のワークロードにわたって総合的に最も高い精度を発揮し、高性能なワークステーションで実行できる程度に小型です（64 GB の Apple Silicon マシンで検証済み）。注: このモデルは、埋め込まれたプロンプトテンプレートの問題を修正するため、リリース後に更新されています。最良の結果を得るには、最新バージョンを使用してください。

主なユースケースがダッシュボード生成の場合は、**Qwen3.6 35B-A3B** も優れた選択肢です。ただし、データインサイトでの性能は Gemma 4 を大きく下回ります。

より高速な応答とより少ないメモリ使用量を求める場合は、**GPT-OSS 20B** が有力な次点です。明らかに高速ですが、Gemma 4 26B には一歩及びません。

いずれのモデルも、[Ollama](https://ollama.ai)、[LM Studio](https://lmstudio.ai)、[vLLM](https://github.com/vllm-project/vllm) など、OpenAI 互換 API を公開するサーバーで実行し、`Endpoint` と `Model` オプションを設定してください：

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = "ollama";                        // ローカルサーバーはキーを無視します
        options.Endpoint = "http://localhost:11434/v1";
        options.Model = "gemma-4-26b-a4b-it";
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript title="server.js"
revealAI.withOptions({
    defaultProvider: 'openai',
    settings: {
        openai: {
            ApiKey: 'ollama',                             // ローカルサーバーはキーを無視します
            Endpoint: 'http://localhost:11434/v1',
            Model: 'gemma-4-26b-a4b-it'
        }
    }
});
```

  </TabItem>

  <TabItem value="java" label="Java">

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", "ollama",                       // ローカルサーバーはキーを無視します
                "Endpoint", "http://localhost:11434/v1",
                "Model", "gemma-4-26b-a4b-it"));
```

  </TabItem>
</Tabs>

:::note ローカルモデルとダッシュボード生成
ローカルモデルは、データインサイトや単純なダッシュボード生成には適しています。ただし、複雑な複数ウィジェットのダッシュボードについては、最も高性能なクラウドモデルの方が依然として明らかに信頼性が高いため、完全なローカル構成に踏み切る前に独自のプロンプトで検証してください。「思考型」／推論型のローカルモデルは避けてください。必要な JSON スキーマを守るのが苦手で、控えめなハードウェアでは低速です。
:::

## ベンチマークの概要 {#benchmark-summary}

上記の推奨事項は、Reveal が継続的に実施しているベンチマークに基づいています。各モデルは、Northwind サンプルデータベースを用いた 2 つの 10 タスクのスイート（1 つはダッシュボード生成用、もう 1 つはデータインサイト用）を実行します。タスクは難易度が段階的に上がり、独立した LLM ジャッジによって採点されます。スコアは、モデルが 10 タスクのうちいくつを**確実に**処理できたか（大半の試行で正しい結果を返したか）を 10 点満点で示したものです。**DNF** はスイートが完走しなかったこと（モデルが序盤のタスクで失敗し、実行が中止されたこと）を意味します。**DNR** は、このワークフローではモデルを対話的にベンチマークすることが現実的でなかったため、実行が完了しなかったことを意味します。

テストしたすべてのモデルの全結果を以下に示します。現在お使いのモデルを見つけて、比較してみてください。重視するワークロードでスコアが低い場合、上記で推奨したモデルはそのまま置き換えられます。

### クラウドモデル {#cloud-models}

| モデル | プロバイダー | ダッシュボード生成 | データインサイト |
|-------|----------|:--------------------:|:-------------:|
| **GPT-5.6 Luna**（推奨） | OpenAI | 10 | 10 |
| GPT-5.6 Sol | OpenAI | 10 | 10 |
| GPT-5.6 Terra | OpenAI | 9 | 10 |
| GPT-5.5 | OpenAI | 10 | 10 |
| GPT-5.5 Pro | OpenAI | DNR | DNR |
| GPT-5.4 Pro | OpenAI | DNR | DNR |
| GPT-5.4 | OpenAI | 6 | 10 |
| GPT-5.4 mini | OpenAI | 6 | 9 |
| GPT-5.4 nano | OpenAI | 6 | 6 |
| GPT-5.3 Codex | OpenAI | 7 | 9 |
| GPT-5.2 | OpenAI | 8 | 9 |
| GPT-5.1 | OpenAI | 8 | 8 |
| GPT-5 | OpenAI | 6 | 6 |
| GPT-4.1 | OpenAI | 10 | 9 |
| Claude Fable 5 | Anthropic | 10 | 10 |
| Claude Opus 5 | Anthropic | 10 | 10 |
| **Claude Opus 4.8**（推奨） | Anthropic | 10 | 10 |
| **Claude Opus 4.7**（推奨） | Anthropic | 10 | 10 |
| Claude Opus 4.6 | Anthropic | 9 | 10 |
| Claude Opus 4.5 | Anthropic | 8 | 8 |
| Claude Opus 4.1 | Anthropic | 10 | 4 |
| Claude Sonnet 5 | Anthropic | 8 | 10 |
| Claude Sonnet 4.6 | Anthropic | 6 | 10 |
| Claude Sonnet 4.5 | Anthropic | 9 | 9 |
| **Claude Haiku 4.5**（推奨） | Anthropic | 9 | 10 |
| **Gemini 3.5 Flash**（推奨） | Google | 10 | 10 |
| Gemini 3.6 Flash | Google | 9 | 10 |
| Gemini 3.5 Flash Lite | Google | 10 | 10 |
| Gemini 3.1 Pro | Google | 8 | 9 |
| Gemini 3 Pro | Google | 7 | 9 |
| Gemini 3 Flash | Google | 6 | 7 |
| Gemini 3.1 Flash Lite | Google | 4 | 7 |
| Gemini 2.5 Pro | Google | 6 | 8 |
| Gemini 2.5 Flash | Google | 5 | 6 |
| Mercury 2 | Inception Labs | 4 | 5 |

新しいバージョンやプレビュー版のモデルは、早期アクセスの条件下で測定された場合があり、そのスコアは現在の一般提供（GA）版の挙動を反映していない可能性があります。レイテンシーも大きく異なります。推論志向のモデル（GPT-5.x の一部や、思考が有効なときの Claude Opus / Sonnet）は、特にデータインサイトで回答が大幅に遅くなりますが、それに見合った信頼性の向上はありません。

### オープンウェイトモデル {#open-weight-models}

これらのモデルは、[カスタムエンドポイント](providers-custom-endpoints.md)の設定を使用して、セルフホストするか、ホスト型推論プロバイダー経由でアクセスできます。

| モデル | ダッシュボード生成 | データインサイト | メモ |
|-------|:--------------------:|:-------------:|-------|
| **Gemma 4 26B-A4B**（推奨） | 8 | 9 | 精度と速度のバランスが総合的に最も優れている |
| **Qwen 3.6 27B**（推奨） | 10 | 9 | オープンウェイトで総合的に最高精度（Dense モデル。低速。推論を無効にしてテスト） |
| Gemma 4 12b | 10 | 8 | 非常に良好な結果。やや低速 |
| Qwen3.5 9B | 8 | 9 | 特に小型モデルとしては優れた結果（推論を有効にしてテスト） |
| Ornith 1.0 35b | 9 | 7 | 優れた結果。トークン使用量が多い（推論を無効にしてテスト） |
| Qwen3.6 35B-A3B | 10 | 5 | ダッシュボード生成は非常に優秀。インサイトは弱い（推論を無効にしてテスト） |
| GPT-OSS 20B | 6 | 6 | 最速。メモリ使用量が少ない |
| GPT-OSS 120B | 5 | 8 | 大型。データインサイトに強い |
| Kimi K2 Instruct | 1 | 9 | インサイトに優れるが生成は弱い |
| Qwen3 32B | 6 | 2 | 生成はまずまず、インサイトは弱い |
| Llama 4 Maverick 17B | 3 | 6 | 生成は弱い、インサイトはまずまず |
| Llama 3.3 70B | 1 | 6 | 生成は弱い、インサイトはまずまず |
| Gemma 3 12B | 2 | 4 | 最小。難しいタスクには不向き |
| Qwen3.5 35B-A3B | 3 | DNF | インサイトスイートが完走せず |
| Nemotron 3 Nano 30B | 0 | 3 | 推論モデル。スキーマ遵守が不十分 |
| Gemma 3 27B | DNF | — | 生成スイートが完走せず |
| Llama 3 70B | DNF | — | 生成スイートが完走せず |

オープンウェイトモデルのスコアは、量子化、ホスト、サンプリング設定に大きく左右されます。固定的な数値ではなく、適切に構成された実行における目安として扱ってください。上記の結果は、ワークステーションクラスのハードウェアまたはホスト型推論プロバイダー上で、4 ビット〜8 ビットの量子化を使用したものです。

:::info 状況は常に変化します
モデルの品質は、プロバイダーが新しいバージョンをリリースするたびに変化します。そのため、これらの数値は恒久的なランキングではなく、あくまで一時点のスナップショットとして扱ってください。最適な選択方法は、決定する前に上位の候補を独自のデータとプロンプトで検証することです。
:::
