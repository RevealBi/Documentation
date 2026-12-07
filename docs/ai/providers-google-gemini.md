---
sidebar_label: Google Gemini
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Google Gemini Provider

The Google Gemini provider integrates Reveal SDK AI with Google Cloud's Vertex AI platform, enabling access to Google's Gemini family of models.

## Installation

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Install the Google provider NuGet package:

```bash
dotnet add package Reveal.Sdk.AI.Google
```

  </TabItem>

  <TabItem value="node" label="Node.js">

The Google provider is bundled with `reveal-sdk-node-ai` — no extra package is required:

```bash npm2yarn
npm install reveal-sdk-node-ai
```

  </TabItem>

  <TabItem value="java" label="Java">

The Google provider is bundled with `reveal-sdk-ai` — no extra dependency is required beyond the base AI artifact:

```xml title="pom.xml"
<dependency>
  <groupId>io.revealbi</groupId>
  <artifactId>reveal-sdk-ai</artifactId>
  <version>1.0.6-SNAPSHOT</version>
</dependency>
```

  </TabItem>
</Tabs>

## Configuration

The Google provider registers a **provider connection** named `google`: your project, location and credentials. **Profiles** choose the Gemini model and its generation settings, and clients select profiles, never models. See [AI Providers and Profiles](providers-overview.md) for how the two fit together.

If you define no profiles at all, neither explicit nor [dynamic](byok.md), Reveal creates a default profile named `google` that uses `gemini-3.5-flash`.

### Basic Setup

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Register the Google connection and a profile in your `Program.cs`:

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddReveal();

builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddGoogle(options =>
    {
        options.ProjectId = "your-gcp-project-id";
        options.CredentialsPath = "/path/to/credentials.json";
    })
    .AddProfile("default", p =>
    {
        p.Provider = "google";
        p.Model = "gemini-3.5-flash";
    })
    .SetDefaultProfile("default");

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Declare the Google connection in `providers` and a profile that uses it in `profiles`:

```javascript title="server.js"
const path = require('path');
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');

const revealOptions = {
    plugins: [
        revealAI.withOptions({
            metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
            providers: {
                google: {
                    type: 'Google',
                    projectId: process.env.GCP_PROJECT_ID,
                    credentialsPath: '/path/to/credentials.json'
                }
            },
            profiles: {
                default: { provider: 'google', model: 'gemini-3.5-flash' }
            },
            defaultProfile: 'default'
        })
    ]
};

const app = express();
app.use('/', reveal(revealOptions));
app.listen(5111);
```

  </TabItem>

  <TabItem value="java" label="Java">

Add the Google connection with `addProvider` and a profile that uses it with `addProfile`, then register the plugin:

```java title="Application.java"
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .metadataCatalogFile("config/catalog.json")
        .addProvider("google", Map.of(
                "type", "Google",
                "projectId", System.getenv("GCP_PROJECT_ID"),
                "credentialsPath", "/path/to/credentials.json"))
        .addProfile("default", Map.of("provider", "google", "model", "gemini-3.5-flash"))
        .defaultProfile("default")
        .build();

IRevealServer revealServer = new RevealServerBuilder()
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions))
        .build();
```

  </TabItem>
</Tabs>

Every setup also needs a source for the [metadata catalog](metadata-catalog.md), the datasources the AI can use: `UseMetadataCatalogFile` in ASP.NET, `metadataCatalogFile` in Node.js and Java. Without one, the Node.js and Java plugins stop at startup with "No metadata catalog source configured".

### Using a Configuration File

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

The provider binds the `RevealAI:Providers:google` configuration section, and profiles bind `RevealAI:Profiles`:

```json title="appsettings.json"
{
  "RevealAI": {
    "Providers": {
      "google": {
        "ProjectId": "your-gcp-project-id",
        "CredentialsPath": "/path/to/credentials.json",
        "Location": "global"
      }
    },
    "Profiles": {
      "default": {
        "Provider": "google",
        "Model": "gemini-3.5-flash",
        "Temperature": 0,
        "MaxOutputTokens": 8192,
        "AdditionalProperties": { "topK": 32 }
      }
    },
    "DefaultProfile": "default"
  }
}
```

With configuration binding, the code only adds the catalog source, which has no configuration key:

```csharp
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddGoogle();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js does not bind to `appsettings.json`. Load your settings from environment variables, a secrets manager, or a local config file and pass them inline:

```javascript title="server.js"
revealAI.withOptions({
    metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
    providers: {
        google: {
            type: 'Google',
            projectId: process.env.GCP_PROJECT_ID,
            credentialsPath: '/path/to/credentials.json',
            location: 'global'
        }
    },
    profiles: {
        default: {
            provider: 'google',
            model: 'gemini-3.5-flash',
            temperature: 0,
            maxOutputTokens: 8192,
            additionalProperties: { topK: 32 }
        }
    },
    defaultProfile: 'default'
});
```

  </TabItem>

  <TabItem value="java" label="Java">

Java does not bind to `appsettings.json`. Load your settings from environment variables, a secrets manager, or a local config file and pass them inline:

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .metadataCatalogFile("config/catalog.json")
        .addProvider("google", Map.of(
                "type", "Google",
                "projectId", System.getenv("GCP_PROJECT_ID"),
                "credentialsPath", "/path/to/credentials.json",
                "location", "global"))
        .addProfile("default", Map.of(
                "provider", "google",
                "model", "gemini-3.5-flash",
                "temperature", 0,
                "maxOutputTokens", 8192,
                "additionalProperties", Map.of("topK", 32)))
        .defaultProfile("default")
        .build();
```

  </TabItem>
</Tabs>

### Legacy Configuration

Earlier versions set the model and its generation settings on the Google connection: `Model`, `Temperature`, `MaxTokens`, `TopP` and `TopK` on the `AddGoogle` options or in the `RevealAI:Google` section, and the `defaultProvider` and `settings` plugin options in Node.js and Java. That configuration still works but is deprecated. As long as you define no profiles of your own, explicit or dynamic, Reveal turns it into a profile named `google`.

A legacy configuration without `Model` uses `gemini-3.5-flash`. Earlier versions of the Google provider defaulted to `gemini-2.5-pro` instead, which Google retired on October 20, 2026, so an upgrade can't keep that default: if you relied on it, set `Model` (or the profile's `Model`) to a current model from [Available Models](#available-models).

:::caution Migrating in steps

The synthesized `google` profile exists only while you define no explicit or dynamic profiles. The first `AddProfile`, `RevealAI:Profiles` entry or dynamic profile you add removes it, so clients or intent mappings that still select `google` stop resolving. While you migrate, define a profile named `google` yourself with the model you had in `Model`.

:::

To move to profiles, keep the connection options (`ProjectId`, credentials, `Location`, `Publisher`, `NetworkTimeout`) on the connection and move the model settings to a profile:

| Legacy connection option | Profile setting |
|---|---|
| `Model` | `Model` |
| `Temperature` | `Temperature` |
| `MaxTokens` | `MaxOutputTokens` |
| `TopP` | `TopP` |
| `TopK` | `AdditionalProperties["topK"]` |

In ASP.NET, the legacy `RevealAI:Google` section still binds alongside `RevealAI:Providers:google`; when both set the same option, `RevealAI:Providers:google` wins. In Node.js and Java, the legacy `settings` are ignored as soon as the plugin options use any of the newer options (`providers`, `profiles`, `intents`, `defaultProfile` or `dynamicProfiles` in Node.js; `addProvider`, `addProfile`, `mapIntent`, `defaultProfile` or `addDynamicProfile` in Java).

## Options

### Connection Options

The same option names are used across all server platforms. ASP.NET sets them on the strongly-typed `options` object or in the `RevealAI:Providers:google` section; Node.js and Java set them on the `google` provider entry.

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `ProjectId` | `string` | `""` | **Required.** Your Google Cloud project ID. |
| `CredentialsPath` | `string` | `""` | Path to the service account's JSON key file. Set this or `ServiceAccountJson`, not both. |
| `ServiceAccountJson` | `string` | `""` | The contents of the service account's JSON key file, for keys kept in a secrets manager or an environment variable. Set this or `CredentialsPath`, not both. See [Passing the Key as JSON](#passing-the-key-as-json). |
| `Location` | `string` | `"global"` | Where Vertex AI processes requests: `global`, a multi-region (`us` or `eu`), or a single region such as `europe-west2`. See [Locations](#locations). |
| `Publisher` | `string` | `"google"` | The model publisher. |
| `NetworkTimeout` | `int` | *(none)* | Optional per-request timeout, in seconds, for calls to Vertex AI. Must be greater than zero when set. |

With neither `CredentialsPath` nor `ServiceAccountJson` set, the provider uses [Application Default Credentials](#setting-up-credentials).

### Profile Settings

Set these on a profile that uses the Google connection. [AI Providers and Profiles](providers-overview.md#profiles) lists the settings every profile shares, such as `DisplayName` and `Description`.

| Setting | Description |
|---------|-------------|
| `Provider` | **Required.** The connection name, `google` unless you registered it under another name. |
| `Model` | **Required.** The Gemini model ID, such as `gemini-3.5-flash`. See [Available Models](#available-models). |
| `Temperature` | Controls randomness (0.0 to 2.0). Lower values are more deterministic. |
| `MaxOutputTokens` | Maximum number of tokens to generate in the response. |
| `TopP` | Nucleus sampling parameter (0.0 to 1.0). |
| `AdditionalProperties["topK"]` | Gemini's top-K sampling parameter: how many of the most likely tokens are considered. |

Settings a profile leaves unset use the model's own defaults. The default profile Reveal creates when you define no explicit or dynamic profiles uses `Temperature` 0, `MaxOutputTokens` 32768, `TopP` 1 and `topK` 32.

## Google Cloud Prerequisites

Before using the Google Gemini provider, you need:

1. A **Google Cloud project** with billing enabled
2. The **Vertex AI API** enabled in your project
3. An identity with the **Vertex AI User** role for the provider to authenticate as (see [Setting Up Credentials](#setting-up-credentials))

### Setting Up Credentials

The provider authenticates in one of two ways:

- **A service account key.** Set `CredentialsPath` to the key file's path, or pass the file's contents in `ServiceAccountJson`. Follow [Creating a Service Account Key](#creating-a-service-account-key) below.
- **[Application Default Credentials](https://cloud.google.com/docs/authentication/application-default-credentials) (ADC).** Leave both options empty, and the provider finds credentials in its environment: the file named by the `GOOGLE_APPLICATION_CREDENTIALS` environment variable, your own account after `gcloud auth application-default login` (handy for local development), or the service account attached to the Google Cloud resource your application runs on, such as Cloud Run, GKE, or Compute Engine. No key file is needed, and any credential type ADC supports works. Whatever identity ADC finds needs the Vertex AI User role.

#### Creating a Service Account Key

These steps apply only to key-based authentication (`CredentialsPath` or `ServiceAccountJson`):

1. Go to the [Google Cloud Console](https://console.cloud.google.com)
2. Navigate to **IAM & Admin** > **Service Accounts**
3. Create a new service account or select an existing one
4. Grant the **Vertex AI User** role
5. Create a key in JSON format and download it
6. Set the `CredentialsPath` option to the path of the downloaded JSON file, or pass its contents in `ServiceAccountJson`

The provider hands the key to the Vertex AI client directly. It doesn't change any environment variable, so other Google libraries in your application keep their own credentials.

`CredentialsPath` and `ServiceAccountJson` accept only service account keys. The provider stops at startup with an error if the key is invalid, if it's another kind of Google credential (such as a gcloud user credential or a workload identity federation configuration), or if both options are set. This restriction doesn't apply to ADC: to use another credential type, leave both options empty.

### Passing the Key as JSON

If you keep the key in a secrets manager or an environment variable rather than in a file, pass the JSON itself in `ServiceAccountJson`. It replaces `CredentialsPath`: if you're switching from the file-based setup above, remove `CredentialsPath` wherever you set it, because the provider stops at startup when both are set. The examples read the key from a `GCP_SERVICE_ACCOUNT_JSON` environment variable:

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddGoogle(options =>
    {
        options.ProjectId = "your-gcp-project-id";
        options.ServiceAccountJson = Environment.GetEnvironmentVariable("GCP_SERVICE_ACCOUNT_JSON")!;
    });
```

With configuration binding, you can skip the code and set the key in User Secrets or an environment variable instead. The key's name depends on where you set it:

- **User Secrets** (and other JSON configuration) use colons: `RevealAI:Providers:google:ServiceAccountJson`.
- **Environment variables** use double underscores, which only the environment variable provider turns into colons: `RevealAI__Providers__google__ServiceAccountJson`.

The `RevealAI:Google:ServiceAccountJson` and `RevealAI__Google__ServiceAccountJson` names of the legacy section (see [Legacy Configuration](#legacy-configuration)) bind too. A key under any other name isn't an error: `ServiceAccountJson` stays empty, and the provider falls back to Application Default Credentials. For example, to store the key file's contents in User Secrets:

```bash
dotnet user-secrets set "RevealAI:Providers:google:ServiceAccountJson" "$(cat /path/to/credentials.json)"
```

ASP.NET merges every configuration source, and the code above runs after them. A `CredentialsPath` left in `appsettings.json` (for example, from the [configuration file example](#using-a-configuration-file)) stays set alongside `ServiceAccountJson`, so delete it there too.

  </TabItem>

  <TabItem value="node" label="Node.js">

Set `serviceAccountJson` on the Google connection in `providers`:

```javascript title="server.js"
revealAI.withOptions({
    metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
    providers: {
        google: {
            type: 'Google',
            projectId: process.env.GCP_PROJECT_ID,
            serviceAccountJson: process.env.GCP_SERVICE_ACCOUNT_JSON
        }
    },
    profiles: {
        default: { provider: 'google', model: 'gemini-3.5-flash' }
    },
    defaultProfile: 'default'
});
```

With the legacy `defaultProvider` and `settings` options, set it in the `google` settings instead:

```javascript title="server.js"
// Legacy configuration: defaultProvider and settings
const aiSettings = {
    google: {
        ProjectId: process.env.GCP_PROJECT_ID,
        ServiceAccountJson: process.env.GCP_SERVICE_ACCOUNT_JSON
    }
};
```

The legacy `settings` are ignored as soon as the plugin options use `providers`, `profiles`, `intents`, `defaultProfile` or `dynamicProfiles`, so in that case set `serviceAccountJson` on the `providers` entry.

  </TabItem>

  <TabItem value="java" label="Java">

Set `serviceAccountJson` on the Google connection in `addProvider`:

```java title="Application.java"
RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .metadataCatalogFile("config/catalog.json")
        .addProvider("google", Map.of(
                "type", "Google",
                "projectId", System.getenv("GCP_PROJECT_ID"),
                "serviceAccountJson", System.getenv("GCP_SERVICE_ACCOUNT_JSON")))
        .addProfile("default", Map.of("provider", "google", "model", "gemini-3.5-flash"))
        .defaultProfile("default")
        .build();
```

With the legacy `defaultProvider` and `settings` options, set it in the `google` settings instead:

```java title="Application.java"
// Legacy configuration: defaultProvider and settings
Map<String, Object> aiSettings = Map.of(
        "google", Map.of(
                "ProjectId", System.getenv("GCP_PROJECT_ID"),
                "ServiceAccountJson", System.getenv("GCP_SERVICE_ACCOUNT_JSON")));
```

The legacy `settings` are ignored as soon as the plugin options use `addProvider`, `addProfile`, `mapIntent`, `defaultProfile` or `addDynamicProfile`, so in that case set `serviceAccountJson` on the `addProvider` entry.

  </TabItem>
</Tabs>

Make sure `GCP_SERVICE_ACCOUNT_JSON` (and `GCP_PROJECT_ID` in the Node.js and Java examples) is set in the environment your server runs in. If the key variable is missing, ASP.NET and Node.js leave `ServiceAccountJson` empty, so the provider quietly falls back to Application Default Credentials instead of failing. In Java, `Map.of` doesn't accept `null` values, so a missing variable throws a `NullPointerException` while the settings are built.

## Available Models

| Model | Description |
|-------|-------------|
| `gemini-3.5-flash` | Recommended. The model of the default profile Reveal creates when you define no profiles |
| `gemini-3.5-flash-lite` | Lower-cost model for lighter workloads |
| `gemini-3.8-flash` | Newer Flash model for long, multi-step tasks |

Google adds and retires Gemini models regularly (the 2.5 models were retired on October 20, 2026), and availability varies by location. See Google's [Gemini model versions](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/model-versions) for current models and their retirement dates. To use several models, define a profile for each:

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .AddGoogle(options =>
    {
        options.ProjectId = "your-project-id";
        options.CredentialsPath = "/path/to/credentials.json";
    })
    .AddProfile("fast", p => { p.Provider = "google"; p.Model = "gemini-3.5-flash"; })
    .AddProfile("lite", p => { p.Provider = "google"; p.Model = "gemini-3.5-flash-lite"; })
    .SetDefaultProfile("fast");
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
revealAI.withOptions({
    metadataCatalogFile: path.resolve(__dirname, 'config', 'catalog.json'),
    providers: {
        google: {
            type: 'Google',
            projectId: 'your-project-id',
            credentialsPath: '/path/to/credentials.json'
        }
    },
    profiles: {
        fast: { provider: 'google', model: 'gemini-3.5-flash' },
        lite: { provider: 'google', model: 'gemini-3.5-flash-lite' }
    },
    defaultProfile: 'fast'
});
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
RevealAIPluginOptions aiPluginOptions = RevealAIPluginOptions.builder()
        .metadataCatalogFile("config/catalog.json")
        .addProvider("google", Map.of(
                "type", "Google",
                "projectId", "your-project-id",
                "credentialsPath", "/path/to/credentials.json"))
        .addProfile("fast", Map.of("provider", "google", "model", "gemini-3.5-flash"))
        .addProfile("lite", Map.of("provider", "google", "model", "gemini-3.5-flash-lite"))
        .defaultProfile("fast")
        .build();
```

  </TabItem>
</Tabs>

## Locations

The `Location` option sets where Vertex AI processes your requests. It accepts three kinds of location:

| Kind | `Location` | Endpoint |
|------|------------|----------|
| Global (default) | `global` | `aiplatform.googleapis.com` |
| Multi-region | `us`, `eu` | `aiplatform.us.rep.googleapis.com`, `aiplatform.eu.rep.googleapis.com` |
| Single region | for example `us-central1`, `europe-west2`, `asia-northeast1` | `{region}-aiplatform.googleapis.com` |

The default, `global`, offers the most models: new Gemini models are often available only on the global endpoint at first. Use a multi-region or a single region when requests must be processed in that area, for example for data residency.

Not every model is available in every location. For example, `gemini-3.5-flash` is available on `global` and the `us` and `eu` multi-regions, but not in `us-central1`. Check the model's page in Google's [Gemini model versions](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/model-versions) for its locations before you set `Location`.

:::caution Upgrading: check data residency

Earlier versions of the SDK used `us-central1` as the default. If your configuration doesn't set `Location`, requests that went to `us-central1` go to the global endpoint after you upgrade, and Google can process them in any region where the model is available. If your requests must be processed in a specific area, set `Location` to a multi-region (`us` or `eu`) or a single region that serves your model before you upgrade.

Earlier versions also didn't support the `us` and `eu` multi-regions. On those versions, set `Location` to `global` or to a single region.

:::

:::danger Never Commit Credentials

Never commit Google Cloud credentials JSON files to source control, or paste their contents into committed configuration. Store them securely and pass the path or the JSON through environment variables, User Secrets, or a secrets manager.

:::
