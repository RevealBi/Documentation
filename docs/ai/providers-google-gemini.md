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

### Basic Setup

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

Add the Google Gemini provider in your `Program.cs`:

```csharp title="Program.cs"
using Reveal.Sdk;
using Reveal.Sdk.AI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddReveal();

builder.Services.AddRevealAI()
    .AddGoogle(options =>
    {
        options.ProjectId = "your-gcp-project-id";
        options.CredentialsPath = "/path/to/credentials.json";
    });

var app = builder.Build();
app.MapControllers();
app.Run();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Pass Google settings under the `google` key in the `settings` object:

```javascript title="server.js"
const reveal = require('reveal-sdk-node');
const revealAI = require('reveal-sdk-node-ai');
const express = require('express');

const aiSettings = {
    google: {
        ProjectId: process.env.GCP_PROJECT_ID,
        CredentialsPath: '/path/to/credentials.json'
    }
};

const revealOptions = {
    plugins: [
        revealAI.withOptions({
            defaultProvider: 'google',
            settings: aiSettings
        })
    ]
};

const app = express();
app.use('/', reveal(revealOptions));
app.listen(5111);
```

  </TabItem>

  <TabItem value="java" label="Java">

Pass Google settings under the `google` key in the `settings` map and register the plugin:

```java title="Application.java"
import io.revealbi.ai.RevealAIPlugin;
import io.revealbi.ai.RevealAIPluginOptions;
import io.revealbi.core.IRevealServer;
import io.revealbi.core.RevealServerBuilder;

import java.util.Map;

Map<String, Object> aiSettings = Map.of(
        "google", Map.of(
                "ProjectId", System.getenv("GCP_PROJECT_ID"),
                "CredentialsPath", "/path/to/credentials.json"));

RevealAIPluginOptions aiPluginOptions = new RevealAIPluginOptions(
        "google",
        "config/catalog.json",
        null,
        null,
        Map.of("settings", aiSettings));

IRevealServer revealServer = new RevealServerBuilder()
        .addPlugin(RevealAIPlugin.withOptions(aiPluginOptions))
        .build();
```

  </TabItem>
</Tabs>

### Using a Configuration File

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

The provider automatically binds to the `RevealAI:Google` configuration section:

```json title="appsettings.json"
{
  "RevealAI": {
    "Google": {
      "ProjectId": "your-gcp-project-id",
      "CredentialsPath": "/path/to/credentials.json",
      "Location": "us-central1",
      "Model": "gemini-2.5-pro"
    }
  }
}
```

With configuration binding, no code options are needed:

```csharp
builder.Services.AddRevealAI()
    .AddGoogle();
```

  </TabItem>

  <TabItem value="node" label="Node.js">

Node.js does not bind to `appsettings.json`. Load your settings from environment variables, a secrets manager, or a local config file and pass them inline:

```javascript title="server.js"
const aiSettings = {
    google: {
        ProjectId: process.env.GCP_PROJECT_ID,
        CredentialsPath: '/path/to/credentials.json',
        Location: 'us-central1',
        Model: 'gemini-2.5-pro'
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

Java does not bind to `appsettings.json`. Load your settings from environment variables, a secrets manager, or a local config file and pass them inline:

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "google", Map.of(
                "ProjectId", System.getenv("GCP_PROJECT_ID"),
                "CredentialsPath", "/path/to/credentials.json",
                "Location", "us-central1",
                "Model", "gemini-2.5-pro"));
```

  </TabItem>
</Tabs>

## Options

The same option names are used across all server platforms — ASP.NET sets them on the strongly-typed `options` object, Node.js and Java set them as keys in the `google` settings map.

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `ProjectId` | `string` | `""` | **Required.** Your Google Cloud project ID. |
| `CredentialsPath` | `string` | `""` | Path to the service account's JSON key file. Set this or `ServiceAccountJson`, not both. |
| `ServiceAccountJson` | `string` | `""` | The contents of the service account's JSON key file, for keys kept in a secrets manager or an environment variable. Set this or `CredentialsPath`, not both. See [Passing the Key as JSON](#passing-the-key-as-json). |
| `Location` | `string` | `"us-central1"` | The Google Cloud region for the model. |
| `Publisher` | `string` | `"google"` | The model publisher. |
| `Model` | `string` | `"gemini-2.5-pro"` | The Gemini model to use. |
| `Temperature` | `float` | `0` | Controls randomness (0.0 to 2.0). Lower values are more deterministic. |
| `MaxTokens` | `int` | `32768` | Maximum number of tokens to generate in the response. |
| `TopP` | `float` | `1` | Nucleus sampling parameter (0.0 to 1.0). |
| `TopK` | `float` | `32` | Top-K sampling parameter. Controls the number of top tokens considered. |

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
    .AddGoogle(options =>
    {
        options.ProjectId = "your-gcp-project-id";
        options.ServiceAccountJson = Environment.GetEnvironmentVariable("GCP_SERVICE_ACCOUNT_JSON")!;
    });
```

With configuration binding, you can skip the code and set the key in User Secrets or an environment variable instead. The key's name depends on where you set it:

- **User Secrets** (and other JSON configuration) use colons: `RevealAI:Providers:google:ServiceAccountJson`.
- **Environment variables** use double underscores, which only the environment variable provider turns into colons: `RevealAI__Providers__google__ServiceAccountJson`.

The legacy `RevealAI:Google:ServiceAccountJson` and `RevealAI__Google__ServiceAccountJson` names bind too. A key under any other name isn't an error: `ServiceAccountJson` stays empty, and the provider falls back to Application Default Credentials. For example, to store the key file's contents in User Secrets:

```bash
dotnet user-secrets set "RevealAI:Providers:google:ServiceAccountJson" "$(cat /path/to/credentials.json)"
```

ASP.NET merges every configuration source, and the code above runs after them. A `CredentialsPath` left in `appsettings.json` (for example, from the [configuration file example](#using-a-configuration-file)) stays set alongside `ServiceAccountJson`, so delete it there too.

  </TabItem>

  <TabItem value="node" label="Node.js">

Set `serviceAccountJson` on the Google connection in `providers`:

```javascript title="server.js"
revealAI.withOptions({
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
| `gemini-2.5-pro` | Most capable Gemini model (default) |
| `gemini-2.5-flash` | Fast and efficient for most tasks |
| `gemini-2.0-flash` | Previous generation fast model |

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp
builder.Services.AddRevealAI()
    .AddGoogle(options =>
    {
        options.ProjectId = "your-project-id";
        options.CredentialsPath = "/path/to/credentials.json";
        options.Model = "gemini-2.5-flash";
        options.Location = "us-east1";
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript
const aiSettings = {
    google: {
        ProjectId: 'your-project-id',
        CredentialsPath: '/path/to/credentials.json',
        Model: 'gemini-2.5-flash',
        Location: 'us-east1'
    }
};
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
Map<String, Object> aiSettings = Map.of(
        "google", Map.of(
                "ProjectId", "your-project-id",
                "CredentialsPath", "/path/to/credentials.json",
                "Model", "gemini-2.5-flash",
                "Location", "us-east1"));
```

  </TabItem>
</Tabs>

## Regions

The `Location` option determines which Google Cloud region processes your requests. Common options include:

- `us-central1` (default)
- `us-east1`
- `europe-west1`
- `asia-northeast1`
- `global`

Choose a region close to your application for lower latency.

:::danger Never Commit Credentials

Never commit Google Cloud credentials JSON files to source control, or paste their contents into committed configuration. Store them securely and pass the path or the JSON through environment variables, User Secrets, or a secrets manager.

:::
