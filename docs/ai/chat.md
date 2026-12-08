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
DELETE /api/reveal/ai/chat/session
```

## Request Format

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

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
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

Chat maintains server-side conversation history per user and datasource. This enables contextual follow-up questions and iterative refinements.

**How History Works:**

1. **Per-User Sessions**: Each user gets a separate conversation session per datasource
2. **Automatic Context**: Previous questions and answers are automatically included in context for new requests
3. **Persistent State**: History persists across multiple requests until explicitly cleared
4. **Context in Prompts**: Full conversation history is provided to the LLM:
   ```
   Conversation history:
   - User: Show me sales by region
   - Agent: I've created a dashboard with a map visualization...
   - User: Now filter to Q4 only
   ```

**Managing History:**

- **Clear history**: Send `DELETE /api/reveal/ai/chat/session` to reset the session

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

## Refresh Rate of Generated Dashboards

Each visualization and global filter in a Reveal dashboard has a refresh setting (**Refresh Data** in the designer): how many minutes Reveal reuses the data it fetched before it queries the data source again. It's a cache expiration, not a timer. A dashboard that's already open doesn't refresh by itself: Reveal fetches the data again the next time a visualization loads after its data has expired.

Dashboards the AI generates use Reveal's default of 1440 minutes (once a day), and their data sources have no refresh rate of their own. Set `DefaultRefreshRate` (in minutes) to use a different rate. The AI applies it to:

- **Visualizations**: the cache expiration of every visualization it generates, including the tables joined into one.
- **Global filters**: the cache expiration of every global filter it generates.
- **Data sources**: the refresh rate of the dashboard's data sources. The designer uses it as the starting refresh setting for the visualizations added to the dashboard later.

A value of `0` (**Always** in the designer) makes Reveal query the data source every time a visualization loads, without reusing earlier data. Negative values aren't allowed: the options fail validation when the application starts. Leave `DefaultRefreshRate` unset (the default) to keep Reveal's defaults.

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```json title="appsettings.json"
{
  "RevealAI": {
    "DefaultRefreshRate": 60
  }
}
```

Or in code:

```csharp title="Program.cs"
builder.Services.AddRevealAI(options => options.DefaultRefreshRate = 60);
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Pass a `RevealAI` section to `withOptions`. Options the plugin doesn't define itself are forwarded as-is.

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

Pass a `RevealAI` section in the `additionalOptions` map.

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

### Which Rate Applies

When `DefaultRefreshRate` is set, the content the AI generates gets its rate this way:

1. A data source that already has a refresh rate of its own (for example, one kept from the dashboard being edited) keeps it, and the new visualizations and global filters on that data source use that rate, the same way the designer sets up new visualizations from their data source.
2. Any other data source, and the new visualizations and global filters on it, get `DefaultRefreshRate`.

When `DefaultRefreshRate` isn't set, new visualizations and global filters keep Reveal's default of 1440 minutes, even on a data source that has a refresh rate of its own, and the AI doesn't change the data sources' refresh rates.

### AI Edits

When the AI edits a dashboard, the visualizations, global filters, joined tables and data sources the edit keeps retain the refresh settings they had in the dashboard the edit starts from, whether `DefaultRefreshRate` is set or not. Only the content the edit adds follows the rules above.

The edit starts from the dashboard sent in the request's `dashboard` parameter or, without one, from the last dashboard the session generated. To keep the changes made in the designer since then, refresh settings included, send the current dashboard with the edit request (see [Dashboard Context](/ai/sdk-chat#dashboard-context)).
