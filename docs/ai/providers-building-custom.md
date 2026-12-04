---
sidebar_label: Building a Custom Provider
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Building a Custom Provider

Implement `IAIProvider` to connect Reveal SDK AI to an LLM service that does not have a built-in provider. A provider is a connection adapter; register it by name and expose it through one or more [profiles](providers-overview.md#profiles). Clients select profiles, never providers directly. On Node.js and Java, the provider is a callback instead: see [Node.js and Java callbacks](#nodejs-and-java-callbacks).

## Implement the provider

Implement `GetResponseAsync`. Reveal resolves the selected profile before calling the provider, so `request.Settings` includes the model and call settings.

```csharp title="MyCustomProvider.cs"
using Reveal.Sdk.AI;

public sealed class MyCustomProvider : IAIProvider
{
    public async Task<AIResponse> GetResponseAsync(
        AIRequest request,
        CancellationToken cancellationToken = default)
    {
        // Send request.Messages and request.Settings to your LLM service.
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

| `AIRequest` property | Description |
|---|---|
| `Messages` | Conversation messages with their roles. |
| `Settings` | Fully resolved profile settings, including the model. |
| `Intent` | The SDK workflow that initiated the request. See [Intents](intents.md). |
| `ResponseFormat` | Whether text or JSON output is requested. |
| `UserContext` | Calling user, or the system user for background work. |

Return `AIResponse` with the generated `Text`; include `FinishReason`, `Model`, and `AITokenUsage` whenever the service reports them.

A user message can carry `StablePrefixLength`: how many leading UTF-16 code units of its `Content` stay the same from one request to the next (the prompt's instructions and schema). They're counted as `string.Length` and `Substring` count them, not as user-visible characters. It's a hint for services with explicit prompt caching, which can mark that prefix as a cache point; a service that caches prefixes on its own, or doesn't cache, can ignore it.

## Register the connection and profile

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

Do not keep a model name inside the provider implementation. One provider can serve multiple profiles; read the resolved model and generation settings from `request.Settings`.

:::

## Node.js and Java callbacks {#nodejs-and-java-callbacks}

On Node.js and Java, a custom provider is a callback in the application. Declare the connection under `providers` with the type `Custom`, reference it from a profile, and register a callback under the connection's name.

<Tabs groupId="code" queryString>
  <TabItem value="node" label="Node.js" default>

Register the callback in the `callbacks.aiProvider` dictionary, keyed by the connection's name:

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
                // Send request.messages and request.settings to your LLM service.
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

The callback receives the parsed request and returns the response object, or a promise of it.

  </TabItem>

  <TabItem value="java" label="Java">

Implement `AIProviderCallback` and pass it to `RevealAIPlugin.withOptions` in the callbacks map, under the key `aiProvider:<name>`:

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
    // Send request.get("messages") and request.get("settings") to your LLM service.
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

`getResponse` receives the request as a Jackson `JsonNode` and returns the response as one. An exception fails the AI call.

  </TabItem>
</Tabs>

A callback registered without a matching `providers` entry also works: its name becomes the connection's name. A single function in `callbacks.aiProvider` on Node.js, or the `aiProvider` key on Java, serves a connection named `custom`.

### Request

| Property | Type | Description |
|---|---|---|
| `messages` | array | Conversation messages, each exactly `{ role, content }`, with `role` set to `system`, `user` or `assistant`. They can be passed to an LLM client as they are. |
| `settings` | object | Settings resolved from the profile: `model`, `temperature`, `maxOutputTokens`, `topP`, `reasoningEffort`, `seed` and `additionalProperties`. Settings the profile doesn't set are `null`. |
| `responseFormat` | string | `"text"` or `"json"`. |
| `intent` | string | The SDK workflow that initiated the request. See [Intents](intents.md). |
| `userContext` | object | The calling user, as `{ userId, properties }`, or `null`. |
| `stablePrefixLengths` | array | Optional. The [stable prefix](#implement-the-provider) of each message, as one entry per message (a number or `null`), in the order of `messages`. Present only when a message has a stable prefix. |

`stablePrefixLengths` requires `reveal-sdk-node-ai` 1.3.0 or later on Node.js, and `reveal-sdk-ai` 1.3.0 or later on Java. It's counted in UTF-16 code units, as JavaScript's `length` and Java's `String.length()` count them, and comes beside the messages rather than inside them, because some LLM APIs reject a message property they don't know.

### Response

| Property | Type | Description |
|---|---|---|
| `text` | string | **Required.** The generated text. A missing or empty `text` fails the AI call. |
| `finishReason` | string | `Stop`, `Length`, `ContentFilter` or `Other`. Defaults to `Stop`. |
| `rawFinishReason` | string | The service's own finish reason. Set it when `finishReason` is `Other`. |
| `usage` | object | `{ inputTokens, outputTokens }`, whenever the service reports them. |
| `model` | string | The model that served the request. |

### Legacy callback contract

Applications that configure the plugin with the older `defaultProvider` and `settings` options, without `providers`, `profiles`, `intents`, `defaultProfile` or `dynamicProfiles`, keep the earlier contract. It is deprecated, and these callbacks don't receive message roles, profile settings or `stablePrefixLengths`:

- On Node.js, the callback is `(userContext, message) => Promise<string>`: `message` is the request as a JSON string, and the callback returns the response as a JSON string.
- On Java, the callback implements `RevealPluginCallback`, whose `invoke(userContext, message)` returns the response JSON as a `CompletableFuture<String>`.
- The request is `{ "Prompt", "Intent", "UserContext", "Model" }`, with the conversation in the single `Prompt` string.
- The response is `{ "content", "finishReason", "usage", "model" }`, with `finishReason` set to `Stop`, `Length` or `ContentFilter`, and `usage` as `{ "inputTokens", "outputTokens" }`.

To move a legacy callback to the current contract, declare `providers` and `profiles`, and change the callback to receive the request object and return a response with `text`.

## Migrating existing providers

`SendPromptAsync(ProviderRequest)` remains temporarily for compatibility. Implement `GetResponseAsync(AIRequest)` for new providers: it preserves message roles and receives profile-resolved settings. The legacy `Name` property is no longer used for selection; the name passed to `AddProvider` identifies the connection.
