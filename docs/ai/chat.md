---
sidebar_label: Chat Endpoint
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Chat Endpoint

AI Chat transforms data analytics into a conversation. Instead of manually building dashboards or writing queries, users simply describe what they want to see or understand. The AI interprets the request, processes the data, and responds with insights, explanations, or generates/modifies dashboards automatically (based both on the current user message and the conversation history).

### Key Capabilities

**Natural Language Dashboard Generation**
Create dashboards by describing what you want: "Show me sales by region for Q4" or "Create a chart comparing product categories by revenue."

**Dashboard Editing**
Modify existing dashboards conversationally: "Add a filter for date range" or "Change the pie chart to a bar chart."

**Data Analysis**
Ask questions about your data: "What are the top 5 customers by revenue?" or "Show me trends in customer satisfaction scores."

**Conversational Context**
The AI maintains conversation history, allowing follow-up questions and refinements: "Now break that down by month" or "Filter to just the Technology category."

---

## Endpoints

**Send Message**
```
POST /api/reveal/ai/chat
```

**Clear Session**
```
DELETE /api/reveal/ai/chat/session?sessionId={sessionId}&datasourceId={datasourceId}
```

Both query parameters are optional. With a `sessionId`, it deletes one session; without one, it deletes all of an authenticated user's sessions. See [Clearing a session](#clearing-a-session).

## Request Format

```typescript
{
  // Required
  message: string,                // Natural language message/request

  // Optional context
  sessionId?: string,             // Client session id: which of the user's conversations this is (see Conversation History)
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

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `sessionId` | string | No | Client session id. Requests from one user with the same `sessionId` continue one conversation; see [Conversation History](#conversation-history). `RevealSdkClient` sends one per browser tab. |
| `datasourceId` | string | No | Identifier of the datasource to work with. Omit it to let the AI choose the datasources from the catalog. |
| `message` | string | Yes | User's natural language message or request |
| `dashboard` | string | No | Dashboard JSON (RDash format) for editing or analysis context |
| `visualizationId` | string | No | Visualization identifier for visualization-specific operations |
| `intent` | string | No | Operation to run instead of letting the AI classify the message. See [Intent values](#intent-values) |
| `updateChatState` | boolean | No | With `intent`, whether the session keeps the operation's result for later requests. Defaults to `false` |
| `model` | string | No | Name of specific LLM model to use for this request |
| `timeZone` | string | No | IANA time zone name (for example `"Asia/Tokyo"`) for the data the AI reads. `RevealSdkClient` sends it automatically; see [Time Zone](/ai/sdk-request-configuration#time-zone). Defaults to UTC |
| `stream` | boolean | No | When `true`, returns a `text/event-stream` (SSE) response with progress events, text chunks, and a final complete event. When `false` (default), returns a plain `application/json` response. |

**Parameter Details:**

- **`datasourceId`**: The datasource the chat works with. Without it, the chat session works over the whole metadata catalog: the AI picks the datasources each request needs, and one dashboard can combine several of them. The AI only considers the datasources whose metadata the request's user can read. If your application restricts datasources per user, filter metadata per user in your [metadata storage provider](./metadata-storage-provider.md), returning nothing for the datasources a user can't use. The browser decides whether a request names a datasource, so don't rely on it to restrict access.
- **`dashboard`**: Provide when editing existing dashboards or analyzing dashboard content.

### Intent values

Without an `intent`, the AI decides from the message whether to build, edit or analyze a dashboard, or to answer conversationally. Set `intent` to run a specific operation instead. The values are the same intent names the response's [`intent`](#response-intent) field reports, except `default`, which isn't accepted as a request value:

| Value | Operation |
|---|---|
| `generation-build-report` | Generate a new dashboard |
| `generation-edit-existing-report` | Edit the current dashboard |
| `generation-add-widget-filters` | Add filters to the current dashboard's visualizations |
| `generation-add-global-filters` | Add dashboard filters to the current dashboard |
| `widget-adjustment-global-filters` | Adjust the dashboard filters the visualization in `visualizationId` uses. Without `visualizationId`, it adjusts every dashboard filter |
| `widget-analysis` | Analyze the visualization in `visualizationId`. Requires `visualizationId` |
| `dashboard-analysis` | Analyze the whole dashboard |

These are the chat operations among Reveal's intents. [Intents](./intents.md) lists every intent, including the ones a request can't set, and how to map each one to a profile.

The values are case-insensitive. The earlier values (`buildreport`, `editexistingreport`, `addwidgetfilters`, `addglobalfilters`, `adjustwidgetglobalfilters`, `widgetanalysis`, `dashboardanalysis`) still work.

When the session has no visualizations, an edit or an add-filters request builds a new dashboard, and a dashboard filter adjustment runs a dashboard analysis. An empty or unrecognized value, `default` included, runs a dashboard analysis.

A request with an `intent` isn't part of the conversation: it doesn't add a turn to the [conversation history](#conversation-history), and by default the session doesn't keep its result, so a later request still works on the earlier dashboard. Set `updateChatState` to `true` to keep the result in the session.

## Response Format

### Non-Streaming (default)

When `stream` is `false` or omitted, the endpoint returns a plain JSON response:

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

`intent` names the operation that ran (see [Response intent](#response-intent)). `finishReason` is the stop reason reported by the LLM. `usage` contains token counts when the active provider reports them.

#### Response intent

`intent` reports what the request did, for example whether a message edited the current dashboard or built a new one. The values are [intent](./intents.md) names:

| Value | The request... |
|---|---|
| `generation-build-report` | Generated a new dashboard |
| `generation-edit-existing-report`, `generation-add-widget-filters`, `generation-add-global-filters` | Edited the current dashboard |
| `widget-analysis` | Analyzed a visualization |
| `dashboard-analysis` | Analyzed the whole dashboard |
| `widget-adjustment-global-filters` | Adjusted the dashboard filters a visualization uses |
| `default` | Answered conversationally, without changing the dashboard |

It's the operation that ran, which can differ from the requested `intent`: an edit requested when the session has no visualizations builds a new dashboard and reports `generation-build-report`. `intent` is missing or `null` when the server couldn't determine which operation ran.

On error, the response includes an error message with the appropriate HTTP status code (400 or 500):

```json
{
  "error": "Error message"
}
```

### Streaming

When `stream` is `true`, the endpoint returns Server-Sent Events (SSE) with the following event types:

#### progress Event
Sent during processing to indicate current status.

```json
event: progress
data: {"message": "Creating a new dashboard"}
```

Common progress messages:
- "Creating a new dashboard"
- "Analyzing the current dashboard"
- "Adding filters to visualizations"
- "Modifying visualization"

#### text Event
Contains fragments of the explanation text as it's generated.

```json
event: text
data: {"content": "Based on your data, I've created"}
```

Text chunks are delivered in ~8 word segments with 20ms delays for natural, ChatGPT-like streaming.

#### complete Event
Sent when processing finishes successfully. Always contains the full result.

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

**Result Structure:**
- `explanation`: Natural language explanation of what was done
- `dashboard`: Generated or modified dashboard JSON (when applicable)
- `intent`: The operation that ran (see [Response intent](#response-intent))
- `finishReason`: Why the LLM stopped generating content. Common values are `Stop`, `Length`, and `ContentFilter`
- `usage`: Optional token usage details from the provider, typically including `inputTokens` and `outputTokens`

The streamed `text` events only carry explanation fragments. `intent`, `finishReason` and `usage` are returned in the final `complete` event payload.

#### error Event
Sent if processing fails.

```json
event: error
data: {"error": "Datasource not found"}
```

## Conversation History

Chat keeps each conversation on the server, in a chat session: its history and its current dashboard. This enables contextual follow-up questions and iterative refinements.

**How History Works:**

1. **Automatic Context**: Previous questions and answers are automatically included in context for new requests
2. **Persistent State**: History persists across requests until the session is cleared or expires
3. **Context in Prompts**: The recent conversation history is provided to the LLM:
   ```
   Conversation history:
   - User: Show me sales by region
   - Agent: I've created a dashboard with a map visualization...
   - User: Now filter to Q4 only
   ```

### Which session a request uses

A session belongs to one user (the `UserId` of the request's user context) and one client session id (the request's `sessionId`). Anonymous requests have no user id, so for them the session id alone identifies the session: anonymous clients that send the same id share it.

- `RevealSdkClient` keeps one session id per browser tab, so each tab is its own conversation. A reload keeps the tab's id; "New chat" (`resetContext()`) switches to a new one. To manage the id yourself, for example one conversation across a user's tabs, set [`chatSessionId`](/ai/sdk-request-configuration#chat-session-id) in the client configuration.
- Without a `sessionId`, an authenticated user has one session. Anonymous requests without a `sessionId` all share one session, which is only suitable for single-user local setups.
- By default the datasource isn't part of the session: a request over another datasource replaces the conversation. To keep one conversation per datasource, or to split sessions by anything else, register a [chat session resolver](#custom-chat-sessions).

A session runs one request at a time. A request that arrives while another one on the same session is still running gets HTTP 429 with the code `ai.session_busy`. Requests on different sessions run in parallel.

### Clearing a session

`DELETE /api/reveal/ai/chat/session` deletes the session that a chat request with the same `sessionId` and `datasourceId` uses, and nothing else. Send the same values, and whatever else your session resolver reads, as the chat requests do. Without a `sessionId`, an authenticated user's sessions are all deleted, unless a session resolver returns a key for that request. A session that is still running a request is deleted when the request ends.

From the client, call `client.ai.chat.resetContext()` to start a new conversation, or `resetContext({ datasourceId })` to reset only that datasource's conversation when sessions are kept per datasource. See [Managing Conversation](/ai/sdk-chat#managing-conversation).

### Limits

Sessions live in server memory. Idle sessions expire (after 120 minutes for authenticated users and 10 minutes for anonymous ones, by default), and the number of sessions is capped: per authenticated user (`MaxSessionsPerUser`, 10), for anonymous users (`MaxAnonymousSessions`, 100) and in total (`MaxSessions`, 2000). Set them in the `RevealAI:ChatManager` configuration section (ASP.NET), the `chatManager` option (Node.js), or a `chatManager` entry in the plugin's additional options (Java). When an authenticated user reaches `MaxSessionsPerUser`, their least recently used idle session is dropped to make room; only when every one of their sessions is running a request does a new one get HTTP 429 (`ai.session_limit_per_user`). When `MaxSessions` is reached, an idle extra session of a user who holds several is dropped; if there's none, a new session gets HTTP 429 (`ai.session_limit_exceeded`), as do new anonymous sessions past `MaxAnonymousSessions`. A value of 0 or less removes a cap.

### Custom chat sessions (Preview) {#custom-chat-sessions}

:::info Preview

The chat session resolver (`IChatSessionResolver` on ASP.NET, the `chatSessionResolver` callback on Node.js and Java) is a preview feature. It works as described below, but its names and shapes may still change.

:::

A chat session resolver splits a user's conversation into several sessions. It returns a key for each request, for example the datasource id for one conversation per datasource, or a workspace your user context provider read from a request header. Requests that resolve to the same key share a conversation.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Implement `IChatSessionResolver` and register it with `UseChatSessionResolver`:

```csharp title="PerDatasourceChatSessionResolver.cs"
using Reveal.Sdk.AI.Chat;

public class PerDatasourceChatSessionResolver : IChatSessionResolver
{
    public Task<string?> ResolveChatSessionAsync(ChatSessionRequest request)
        => Task.FromResult(request.DatasourceId);
}
```

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .AddOpenAI()
    .UseChatSessionResolver<PerDatasourceChatSessionResolver>();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Add `chatSessionResolver` to the plugin's `callbacks`. It returns the key, or a Promise of one:

```javascript title="server.js"
revealAI.withOptions({
    // providers, profiles, ...
    callbacks: {
        chatSessionResolver: (userContext, { sessionId, datasourceId }) => datasourceId
    }
});
```

  </TabItem>

  <TabItem value="java" label="Java">

Register a `ChatSessionResolverCallback` under `"chatSessionResolver"`:

```java title="Application.java"
import io.revealbi.ai.ChatSessionResolverCallback;
import io.revealbi.ai.RevealAIPlugin;

ChatSessionResolverCallback chatSessionResolver =
        (userContext, request) -> request.getDatasourceId();

IRevealServer revealServer = new RevealServerBuilder()
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions, Map.of(
                "chatSessionResolver", chatSessionResolver)))
        .build();
```

  </TabItem>
</Tabs>

The resolver receives the request's user context (with whatever your user context provider put in it), the client `sessionId` and the `datasourceId`. It's called once for each chat request and once for each `DELETE` of a session. Keep in mind:

- **The key is within the user and the session id.** Reveal adds them to it, so two signed-in users never share a session, even when the resolver returns the same key for both, and every split stays under one client session id. (Anonymous requests are kept apart by the session id alone.) Return `null` (Node.js also accepts `undefined` or `''`) for the default session, the one used without a resolver.
- **The session id is untrusted client input.** It arrives trimmed, and an id longer than 64 characters is replaced by its SHA-256 hash.
- **Each split-off session counts against the [limits](#limits).** With one session per datasource, a user holds up to one per datasource in each tab. Raise the limits to match, or users reach them sooner: authenticated users then lose their least recently used idle sessions, and anonymous users get HTTP 429.
- **Clearing works per resolved session.** Send the `datasourceId` (and anything else your resolver reads) with the `DELETE` to clear one of the split-off sessions. A `DELETE` without one clears only the session the resolver returns for no datasource. On "New chat", `RevealSdkClient` also clears the sessions of the datasources it chatted on under the old session id.
- **The resolver is time-limited.** On a chat request it runs within the request's time limit (HTTP 504, `ai.turn_timeout`). On a `DELETE` it gets 10 seconds; past that the request gets a 504 and nothing is deleted.

## Server-Side Implementation

The Chat endpoints are registered automatically when you configure Reveal AI in your application. No additional controller, route, or servlet wiring is required — both POST and DELETE endpoints are ready as soon as the AI services are added.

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

## Metadata Configuration

Chat requires a **metadata catalog** to understand your datasource structure. When a chat request names a datasource, its `datasourceId` must match an `Id` defined in your catalog.

:::info

See the [Metadata Catalog](./metadata-catalog.md) topic for the full catalog schema, configuration options, and examples.

:::
