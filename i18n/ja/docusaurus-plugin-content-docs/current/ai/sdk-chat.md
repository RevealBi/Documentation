---
sidebar_label: チャット
---


# チャット

`client.ai.chat.sendMessage()` メソッドは、会話型アナリティクスを実現します。ユーザーが見たいものや理解したいことを自然言語で記述すると、AI がインサイト、説明、またはダッシュボードの生成・変更で応答します。

## 基本的な使い方

```typescript
import { RevealSdkClient } from '@revealbi/api';
import { RevealUtility } from 'reveal-sdk';

const client = RevealSdkClient.getInstance();

// Send a message and get the complete response
const response = await client.ai.chat.sendMessage({
  message: 'Show me sales trends for the last quarter',
  datasourceId: 'my-datasource',
});

console.log(response.explanation);
// "I've analyzed your sales data for Q4 2024..."

console.log(response.finishReason);
console.log(response.usage?.inputTokens, response.usage?.outputTokens);

if (response.dashboard) {
  // Load the generated dashboard
  const json = JSON.parse(response.dashboard);
  const dashboard = RevealUtility.createDashboardFromJsonObject(json);
  revealView.dashboard = dashboard;
}
```

## 会話の管理

AI はサーバー側で会話履歴を保持しており、文脈に沿ったフォローアップの質問が可能です。履歴をクリアして最初からやり直すことができます。

```typescript
// Reset the conversation context
await client.ai.chat.resetContext();

console.log('Conversation history cleared');
```

以下の場合に使用します:
- 新しいトピックを開始するとき
- データソースを切り替えるとき
- ユーザーが明示的に「最初からやり直す」ことをリクエストしたとき

## ダッシュボードコンテキスト {#dashboard-context}

編集や分析のために既存のダッシュボードを提供します。

```typescript
// Edit an existing dashboard
const response = await client.ai.chat.sendMessage({
  message: 'Add a date filter to this dashboard',
  datasourceId: 'my-datasource',
  dashboard: existingDashboardJson,  // Provide current dashboard JSON
});

if (response.dashboard) {
  // Load the modified dashboard
  loadDashboard(response.dashboard);
}
```

**RVDashboard オブジェクトの使用:**

```typescript
// From RevealView
const currentDashboard = revealView.dashboard;

const response = await client.ai.chat.sendMessage({
  message: 'Explain what this dashboard shows',
  datasourceId: 'my-datasource',
  dashboard: currentDashboard,  // Accepts RVDashboard object
});

console.log(response.explanation);
```

## ストリーミング

任意のリクエストに `stream: true` を追加すると、レスポンスをリアルタイムで受信できます。利用パターンと例については、[ストリーミングレスポンス](./sdk-streaming.md) を参照してください。

---

## リクエストパラメーター

すべてのパラメーターは単一のリクエストオブジェクトで渡します。

| パラメーター | 型 | 必須 | 説明 |
|-----------|------|----------|-------------|
| `message` | `string` | はい | ユーザーの自然言語メッセージまたはリクエスト |
| `datasourceId` | `string` | いいえ | コンテキスト用のデータソース識別子 |
| `dashboard` | `string \| RVDashboard` | いいえ | 編集・分析用のダッシュボード JSON または RVDashboard オブジェクト |
| `visualizationId` | `string` | いいえ | ビジュアライゼーション固有のコンテキスト用のビジュアライゼーション ID |
| `intent` | `string` | いいえ | AI にメッセージを分類させる代わりに実行する操作（`generation-edit-existing-report`、`dashboard-analysis` など）。[インテントの値](chat.md#intent-values)を参照してください |
| `updateChatState` | `boolean` | いいえ | このクエリの後にチャットの状態を更新するかどうか |
| `signal` | `AbortSignal` | いいえ | リクエストをキャンセルするための AbortSignal |
| `stream` | `boolean` | いいえ | ストリーミングモードを有効にする（デフォルト: `false`） |

## レスポンスの型

```typescript
interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

interface ChatResponse {
  explanation?: string;             // AI-generated explanation
  dashboard?: string;               // Generated/modified dashboard JSON
  intent?: string;                  // The operation that ran, e.g. "generation-edit-existing-report"
  finishReason?: string;            // Stop reason returned by the LLM
  usage?: TokenUsage;               // Provider token usage, when available
  error?: string;                   // Error message if request failed
}
```

`explanation` フィールドには AI の自然言語レスポンスが含まれます。`dashboard` フィールドはダッシュボードが生成または変更された場合に値が設定されます。`intent` は実行された操作の名前です（たとえば、メッセージがダッシュボードを編集したのか、新しいダッシュボードを作成したのか）。値については[レスポンスのインテント](chat.md#response-intent)を参照してください。`finishReason` は生成が停止した理由を報告し、`usage` は利用可能な場合にプロバイダーのトークン数を公開します。
