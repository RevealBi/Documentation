---
sidebar_label: チャットエンドポイント
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# チャットエンドポイント

AI チャットはデータ分析を会話に変換します。ダッシュボードを手動で作成したりクエリを記述したりする代わりに、ユーザーは見たいものや理解したいことを説明するだけです。AI がリクエストを解釈し、データを処理し、インサイトや説明を返したり、ダッシュボードを自動的に生成・修正したりします（現在のユーザーメッセージと会話履歴の両方に基づきます）。

### 主な機能 {#key-capabilities}

**自然言語によるダッシュボード生成**
必要なものを説明してダッシュボードを作成します：「Q4の地域別売上を表示して」や「カテゴリ別の収益を比較するチャートを作成して」など。

**ダッシュボードの編集**
既存のダッシュボードを会話形式で修正します：「日付範囲のフィルターを追加して」や「円グラフを棒グラフに変更して」など。

**データ分析**
データについて質問します：「収益上位5社の顧客は？」や「顧客満足度スコアのトレンドを表示して」など。

**会話コンテキスト**
AI は会話履歴を保持し、フォローアップの質問や改善を可能にします：「それを月別に分解して」や「テクノロジーカテゴリだけにフィルターして」など。

---

## エンドポイント {#endpoints}

**メッセージ送信**
```
POST /api/reveal/ai/chat
```

**セッションクリア**
```
DELETE /api/reveal/ai/chat/session
```

## リクエスト形式 {#request-format}

```typescript
{
  // Required
  message: string,                // Natural language message/request

  // Optional context
  datasourceId?: string,          // Datasource to work with (omit it to let the AI choose from the catalog)
  dashboard?: string,             // Dashboard JSON for editing/analysis
  visualizationId?: string,       // Visualization ID for visualization-specific operations
  intent?: string,                // Operation to run, skipping the intent classifier (see Intent values)
  updateChatState?: boolean,      // With intent: keep the operation's result in the session (default: false)

  // Optional configuration
  model?: string,                 // LLM model override
  stream?: boolean                // Return SSE stream instead of JSON (default: false)
}
```

### リクエストパラメーター {#request-parameters}

| パラメーター | 型 | 必須 | 説明 |
|-----------|------|----------|-------------|
| `datasourceId` | string | いいえ | 使用するデータソースの識別子。省略すると、AI がカタログからデータソースを選択します。 |
| `message` | string | はい | ユーザーの自然言語メッセージまたはリクエスト |
| `dashboard` | string | いいえ | 編集または分析コンテキスト用のダッシュボード JSON（RDash 形式） |
| `visualizationId` | string | いいえ | ビジュアライゼーション固有の操作のためのビジュアライゼーション識別子 |
| `intent` | string | いいえ | AI にメッセージを分類させる代わりに実行する操作。[インテントの値](#intent-values)を参照してください |
| `updateChatState` | boolean | いいえ | `intent` を指定した場合に、操作の結果をセッションに保持して後続のリクエストで使用するかどうか。デフォルトは `false` です |
| `model` | string | いいえ | このリクエストに使用する特定の LLM モデル名 |
| `timeZone` | string | いいえ | AI が読み取るデータに適用する IANA タイムゾーン名（例：`"Asia/Tokyo"`）。`RevealSdkClient` は自動的に送信します。[タイムゾーン](/ai/sdk-request-configuration#time-zone)を参照してください。デフォルトは UTC です |
| `stream` | boolean | いいえ | `true` の場合、プログレスイベント、テキストチャンク、最終完了イベントを含む `text/event-stream`（SSE）レスポンスを返します。`false`（デフォルト）の場合、プレーンな `application/json` レスポンスを返します。 |

**パラメーターの詳細:**

- **`datasourceId`**: チャットで使用するデータソース。指定しない場合、チャット セッションはメタデータ カタログ全体を対象に動作します。AI は各リクエストに必要なデータソースを選択し、1 つのダッシュボードで複数のデータソースを組み合わせることができます。AI が対象とするのは、リクエストのユーザーがメタデータを読み取れるデータソースのみです。アプリケーションでユーザーごとにデータソースを制限している場合は、[メタデータ ストレージ プロバイダー](./metadata-storage-provider.md)でユーザーごとにメタデータをフィルターし、ユーザーが使用できないデータソースについては何も返さないようにしてください。リクエストでデータソースを指定するかどうかはブラウザーが決めるため、アクセスの制限にはこれに依存しないでください。
- **`dashboard`**: 既存のダッシュボードを編集する場合やダッシュボードの内容を分析する場合に指定します。

### インテントの値 {#intent-values}

`intent` を指定しない場合、AI はメッセージからダッシュボードを作成、編集、分析するか、会話形式で回答するかを判断します。特定の操作を実行するには `intent` を設定します。値は、レスポンスの [`intent`](#response-intent) フィールドが報告するインテント名と同じです。ただし、`default` はリクエストの値としては受け付けられません：

| 値 | 操作 |
|---|---|
| `generation-build-report` | 新しいダッシュボードを生成します |
| `generation-edit-existing-report` | 現在のダッシュボードを編集します |
| `generation-add-widget-filters` | 現在のダッシュボードのビジュアライゼーションにフィルターを追加します |
| `generation-add-global-filters` | 現在のダッシュボードにダッシュボード フィルターを追加します |
| `widget-adjustment-global-filters` | `visualizationId` のビジュアライゼーションが使用するダッシュボード フィルターを調整します。`visualizationId` を指定しない場合は、すべてのダッシュボード フィルターを調整します |
| `widget-analysis` | `visualizationId` のビジュアライゼーションを分析します。`visualizationId` が必要です |
| `dashboard-analysis` | ダッシュボード全体を分析します |

これらは、Reveal のインテントのうちチャットの操作に該当するものです。リクエストで設定できないものも含むすべてのインテントと、各インテントをプロファイルにマップする方法については、[インテント](./intents.md)を参照してください。

値の大文字と小文字は区別されません。以前の値（`buildreport`、`editexistingreport`、`addwidgetfilters`、`addglobalfilters`、`adjustwidgetglobalfilters`、`widgetanalysis`、`dashboardanalysis`）も引き続き使用できます。

セッションにビジュアライゼーションがない場合、編集またはフィルター追加のリクエストは新しいダッシュボードを作成し、ダッシュボード フィルターの調整はダッシュボードの分析を実行します。空の値または認識されない値（`default` を含む）は、ダッシュボードの分析を実行します。

`intent` を指定したリクエストは会話の一部になりません。[会話履歴](#conversation-history)にターンを追加せず、デフォルトではセッションにその結果を保持しないため、後続のリクエストは引き続き以前のダッシュボードを対象に動作します。結果をセッションに保持するには、`updateChatState` を `true` に設定します。

## レスポンス形式 {#response-format}

### 非ストリーミング（デフォルト） {#non-streaming-default}

`stream` が `false` または省略された場合、エンドポイントはプレーンな JSON レスポンスを返します：

```json
{
  "explanation": "Based on your data, I've created a dashboard showing sales by region...",
  "dashboard": "{...rdash JSON...}",
  "intent": "generation-build-report",
  "finishReason": "Stop",
  "usage": {
    "inputTokens": 1243,
    "outputTokens": 287
  }
}
```

`intent` は実行された操作の名前です（[レスポンスのインテント](#response-intent)を参照）。`finishReason` は LLM が報告した停止理由です。`usage` には、アクティブなプロバイダーが報告する場合にトークン数が含まれます。

#### レスポンスのインテント {#response-intent}

`intent` は、リクエストが何を行ったかを報告します。たとえば、メッセージが現在のダッシュボードを編集したのか、新しいダッシュボードを作成したのかがわかります。値は[インテント](./intents.md)の名前です：

| 値 | リクエストの結果 |
|---|---|
| `generation-build-report` | 新しいダッシュボードを生成しました |
| `generation-edit-existing-report`、`generation-add-widget-filters`、`generation-add-global-filters` | 現在のダッシュボードを編集しました |
| `widget-analysis` | ビジュアライゼーションを分析しました |
| `dashboard-analysis` | ダッシュボード全体を分析しました |
| `widget-adjustment-global-filters` | ビジュアライゼーションが使用するダッシュボード フィルターを調整しました |
| `default` | ダッシュボードを変更せずに、会話形式で回答しました |

これは実際に実行された操作であり、リクエストで指定した `intent` と異なる場合があります。たとえば、セッションにビジュアライゼーションがない状態で編集をリクエストすると、新しいダッシュボードが作成され、`generation-build-report` が報告されます。サーバーが実行された操作を判断できなかった場合、`intent` は含まれないか `null` になります。

エラー時は、適切な HTTP ステータスコード（400 または 500）とともにエラーメッセージを含むレスポンスが返されます：

```json
{
  "error": "Error message"
}
```

### ストリーミング {#streaming}

`stream` が `true` の場合、エンドポイントは以下のイベントタイプを持つ Server-Sent Events（SSE）を返します：

#### progress イベント {#progress-event}
処理中に現在のステータスを示すために送信されます。

```json
event: progress
data: {"message": "Creating a new dashboard"}
```

一般的なプログレスメッセージ：
- "Creating a new dashboard"
- "Analyzing the current dashboard"
- "Adding filters to visualizations"
- "Modifying visualization"

#### text イベント {#text-event}
生成された説明テキストのフラグメントを含みます。

```json
event: text
data: {"content": "Based on your data, I've created"}
```

テキストチャンクは約8語のセグメントで、20ms の遅延で配信され、ChatGPT のような自然なストリーミングを実現します。

#### complete イベント {#complete-event}
処理が正常に完了したときに送信されます。常に完全な結果を含みます。

```json
event: complete
data: {
  "message": "Chat processed successfully",
  "result": {
    "explanation": "Based on your data, I've created a dashboard showing sales by region...",
    "dashboard": "{...rdash JSON...}",
    "intent": "generation-build-report",
    "finishReason": "Stop",
    "usage": {
      "inputTokens": 1243,
      "outputTokens": 287
    }
  }
}
```

**結果の構造:**
- `explanation`: 実行された内容の自然言語による説明
- `dashboard`: 生成または修正されたダッシュボード JSON（該当する場合）
- `intent`: 実行された操作（[レスポンスのインテント](#response-intent)を参照）
- `finishReason`: LLM がコンテンツの生成を停止した理由。一般的な値は `Stop`、`Length`、`ContentFilter` です
- `usage`: プロバイダーから提供される任意のトークン使用量の詳細。通常は `inputTokens` と `outputTokens` が含まれます

ストリーミングされる `text` イベントには、説明のフラグメントのみが含まれます。`intent`、`finishReason`、`usage` は、最後の `complete` イベントのペイロードで返されます。

#### error イベント {#error-event}
処理が失敗した場合に送信されます。

```json
event: error
data: {"error": "Datasource not found"}
```

## 会話履歴 {#conversation-history}

チャットはユーザーおよびデータソースごとにサーバー側の会話履歴を保持します。これにより、コンテキストに基づいたフォローアップの質問や反復的な改善が可能になります。

**履歴の仕組み:**

1. **ユーザーごとのセッション**: 各ユーザーはデータソースごとに個別の会話セッションを取得します
2. **自動コンテキスト**: 以前の質問と回答は、新しいリクエストのコンテキストとして自動的に含まれます
3. **永続的な状態**: 履歴は明示的にクリアされるまで複数のリクエストにわたって保持されます
4. **プロンプト内のコンテキスト**: 完全な会話履歴が LLM に提供されます：
   ```
   Conversation history:
   - User: Show me sales by region
   - Agent: I've created a dashboard with a map visualization...
   - User: Now filter to Q4 only
   ```

**履歴の管理:**

- **履歴のクリア**: `DELETE /api/reveal/ai/chat/session` を送信してセッションをリセットします

## サーバー側の実装 {#server-side-implementation}

チャットエンドポイントは、アプリケーションで Reveal AI を構成すると自動的に登録されます。追加のコントローラー、ルート、サーブレットの構成は不要です。AI サービスを追加するとすぐに、POST と DELETE の両方のエンドポイントが使用可能になります。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddReveal(revealBuilder =>
{
    revealBuilder.AddDataSourceProvider<DataSourceProvider>();
});

// Add Reveal AI - automatically registers chat endpoints
builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = builder.Configuration["RevealAI:OpenAI:ApiKey"];
        options.Model = "gpt-4.1";
    })
    .UseMetadataCatalogFile("config/catalog.json");

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');
const path = require('path');

const aiSettings = {
    openai: {
        ApiKey: process.env.OPENAI_API_KEY,
        Model: 'gpt-4.1'
    }
};

const revealOptions = {
    dataSourceProvider: dataSourceProvider,
    plugins: [
        revealAI.withOptions({
            defaultProvider: 'openai',
            settings: aiSettings,
            metadataCatalogFile: path.resolve(__dirname, 'Reveal', 'Metadata', 'catalog.json')
        })
    ]
};

const app = express();
app.use('/', reveal(revealOptions));
app.listen(5111);
```

  </TabItem>

  <TabItem value="java" label="Java">

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", System.getenv("OPENAI_API_KEY"),
                "Model", "gpt-4.1"));

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
        Path.of("src", "main", "resources", "Reveal", "Metadata", "catalog.json")
                .toAbsolutePath().normalize().toString(),
        null,
        null,
        Map.of("settings", aiSettings));

IRevealServer revealServer = new RevealServerBuilder()
        .setDataSourceProvider(dataSourceProvider)
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions))
        .build();
```

  </TabItem>
</Tabs>

## メタデータ構成 {#metadata-configuration}

チャットにはデータソースの構造を理解するための**メタデータカタログ**が必要です。チャットリクエストでデータソースを指定する場合、その `datasourceId` はカタログで定義された `Id` と一致する必要があります。

:::info

完全なカタログスキーマ、構成オプション、および例については、[メタデータカタログ](./metadata-catalog.md) トピックを参照してください。

:::

## 生成されたダッシュボードの更新頻度 {#refresh-rate-of-generated-dashboards}

Reveal ダッシュボードの各ビジュアライゼーションとグローバル フィルターには、更新設定（ダッシュボード エディターの **データの更新頻度**）があります。これは、取得したデータを Reveal が再利用する時間（分）で、この時間が過ぎるとデータソースに再度クエリを実行します。これはキャッシュの有効期限であり、タイマーではありません。すでに開いているダッシュボードが自動的に更新されることはありません。データの有効期限が切れた後、次にビジュアライゼーションが読み込まれるときに、Reveal がデータを再取得します。

AI が生成するダッシュボードには Reveal のデフォルト値である 1440 分（1 日に 1 回）が使用され、そのデータソースには独自の更新頻度は設定されません。別の頻度を使用するには、`DefaultRefreshRate` を（分単位で）設定します。AI はこの値を次の項目に適用します:

- **ビジュアライゼーション**: AI が生成するすべてのビジュアライゼーション（ビジュアライゼーションに結合されたテーブルを含む）のキャッシュの有効期限。
- **グローバル フィルター**: AI が生成するすべてのグローバル フィルターのキャッシュの有効期限。
- **データソース**: ダッシュボードのデータソースの更新頻度。ダッシュボード エディターは、後でダッシュボードに追加されるビジュアライゼーションの初期の更新設定として、この値を使用します。

値が `0`（ダッシュボード エディターの **常に**）の場合、Reveal は以前のデータを再利用せず、ビジュアライゼーションが読み込まれるたびにデータソースにクエリを実行します。負の値は使用できません。アプリケーションの起動時にオプションの検証が失敗します。Reveal のデフォルト値を維持するには、`DefaultRefreshRate` を設定しないままにします（デフォルト）。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```json title="appsettings.json"
{
  "RevealAI": {
    "DefaultRefreshRate": 60
  }
}
```

または、コードで設定します:

```csharp title="Program.cs"
builder.Services.AddRevealAI(options => options.DefaultRefreshRate = 60);
```

  </TabItem>

  <TabItem value="node" label="Node.js">

`withOptions` に `RevealAI` セクションを渡します。プラグイン自体が定義していないオプションは、そのまま転送されます。

```javascript title="server.js"
revealAI.withOptions({
    defaultProvider: 'openai',
    settings: aiSettings,
    metadataCatalogFile: path.resolve(__dirname, 'Reveal', 'Metadata', 'catalog.json'),
    RevealAI: {
        DefaultRefreshRate: 60
    }
});
```

  </TabItem>

  <TabItem value="java" label="Java">

`additionalOptions` マップで `RevealAI` セクションを渡します。

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "openai",
        Path.of("src", "main", "resources", "Reveal", "Metadata", "catalog.json")
                .toAbsolutePath().normalize().toString(),
        null,
        null,
        Map.of(
                "settings", aiSettings,
                "RevealAI", Map.of("DefaultRefreshRate", 60)));
```

  </TabItem>
</Tabs>

### 適用される更新頻度 {#which-rate-applies}

`DefaultRefreshRate` が設定されている場合、AI が生成するコンテンツの更新頻度は次のように決まります:

1. 独自の更新頻度がすでに設定されているデータソース（編集中のダッシュボードから引き継がれたものなど）はその頻度を保持し、そのデータソース上の新しいビジュアライゼーションとグローバル フィルターにもその頻度が使用されます。これは、ダッシュボード エディターがデータソースに基づいて新しいビジュアライゼーションを設定する方法と同じです。
2. その他のデータソースと、そのデータソース上の新しいビジュアライゼーションとグローバル フィルターには、`DefaultRefreshRate` が適用されます。

`DefaultRefreshRate` が設定されていない場合、データソースに独自の更新頻度が設定されていても、新しいビジュアライゼーションとグローバル フィルターには Reveal のデフォルト値である 1440 分が適用されます。また、AI はデータソースの更新頻度を変更しません。

### AI による編集 {#ai-edits}

AI がダッシュボードを編集する場合、編集後も残るビジュアライゼーション、グローバル フィルター、結合されたテーブル、データソースは、`DefaultRefreshRate` が設定されているかどうかにかかわらず、編集の基になるダッシュボードでの更新設定を保持します。上記のルールに従うのは、編集によって追加されるコンテンツのみです。

編集の基になるのは、リクエストの `dashboard` パラメーターで送信されたダッシュボードです。このパラメーターがない場合は、セッションで最後に生成されたダッシュボードが基になります。それ以降にダッシュボード エディターで行った変更（更新設定を含む）を保持するには、編集リクエストで現在のダッシュボードを送信します（[ダッシュボードコンテキスト](/ai/sdk-chat#dashboard-context) を参照）。
