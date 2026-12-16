---
sidebar_label: Choosing a Model
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Choosing a Model

Reveal SDK AI works with any [supported provider](providers-overview.md) and the models each one offers. Your choice of model is the single biggest factor in the quality, speed, and cost of the AI features you expose to users. This page gives concrete recommendations — a flagship cloud model and a self-hosted local model — backed by Reveal's ongoing benchmarking.

## What the model has to do

Reveal asks the model to handle two very different kinds of work, and a model that excels at one is not guaranteed to excel at the other:

- **Dashboard generation** — the [Chat](sdk-chat.md) endpoint turns a natural-language request ("show me sales by region for 2023") into a dashboard. This is the harder task: the model must emit strictly structured JSON that references real tables and fields, applies the correct chart types, and respects filters and rules. Small formatting mistakes cause the whole result to fail.
- **Data insights** — the [Insights](sdk-insights.md) endpoint analyzes the data behind a visualization to produce summaries, statistical analysis (correlation, trend, mean/standard deviation), and forecasts. The output format is simpler, but the reasoning is more open-ended.

## Recommended flagship models

In our latest runs, the following models strike the best balance between quality, speed, and cost. They are our top recommendations for general use from each major commercial provider:

- **OpenAI GPT-5.6 Luna** ([OpenAI](providers-openai.md)): reliable and fast, with the cleanest dashboards and a low cost per request.
- **Claude Haiku 5.5** ([Anthropic](providers-anthropic.md)): one of the most accurate models we tested, at the same speed as GPT-5.6 Luna. It uses more tokens per request.
- **Gemini 4 Hydrogen** ([Google Gemini](providers-google-gemini.md)): one of the most accurate and consistent models we tested, but about twice as slow as the other two.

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

See the corresponding provider help page for all configuration options.

### Strong alternatives

These models also scored near the top of our benchmarks and are good choices if they suit your provider or budget better:

- **OpenAI GPT-6.3 Astra** ([OpenAI](providers-openai.md)): very consistent and fast, with one of the lowest costs per correct answer.
- **OpenAI GPT-6 Luna** ([OpenAI](providers-openai.md)): slightly more accurate than GPT-5.6 Luna on dashboards, but slower.
- **Claude Sonnet 5.5** ([Anthropic](providers-anthropic.md)): very accurate and fast. It uses more tokens per request.


:::tip Large reasoning models are not always better
For these structured tasks, dedicated reasoning models (like **GPT 5.4 Pro** and **GPT 5.5 Pro**) may be **slower and less reliable** than other, faster flagship models. They can take much longer to answer and are more prone to timeouts. Reach for a faster flagship model first.
:::

## Recommended local model

If you need to keep data on your own infrastructure or avoid per-token API costs, you can run a model locally and point the OpenAI provider at it through a [custom endpoint](providers-custom-endpoints.md).

**Use Qwen 4 35B-A3B.** It is the most accurate open-weight model in our current benchmark, and it runs on a capable workstation. We tested an 8-bit quantization with a 64K context window and thinking turned off. Expect it to be noticeably less reliable than the cloud models above, especially on complex dashboards (see the [benchmark summary](#benchmark-summary)).

:::tip Turn thinking off the right way
How you disable thinking depends on your model server. For Qwen 4 on servers that accept a reasoning level, set the provider's `ReasoningEffort` option to `"off"` rather than `"none"`: some servers still open a short thinking block for `"none"`, and the model can then answer with a question instead of a dashboard.
:::

Run the model with a server that exposes an OpenAI-compatible API — such as [Ollama](https://ollama.ai), [LM Studio](https://lmstudio.ai), or [vLLM](https://github.com/vllm-project/vllm) — and set the `Endpoint` and `Model` options:

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .AddOpenAI(options =>
    {
        options.ApiKey = "ollama";                        // local servers ignore the key
        options.Endpoint = "http://localhost:11434/v1";
        options.Model = "qwen4-35b-a3b";          // the model name your server lists
    });
```

  </TabItem>

  <TabItem value="node" label="Node.js">

```javascript title="server.js"
revealAI.withOptions({
    defaultProvider: 'openai',
    settings: {
        openai: {
            ApiKey: 'ollama',                             // local servers ignore the key
            Endpoint: 'http://localhost:11434/v1',
            Model: 'qwen4-35b-a3b'                        // the model name your server lists
        }
    }
});
```

  </TabItem>

  <TabItem value="java" label="Java">

```java title="Application.java"
Map<String, Object> aiSettings = Map.of(
        "openai", Map.of(
                "ApiKey", "ollama",                       // local servers ignore the key
                "Endpoint", "http://localhost:11434/v1",
                "Model", "qwen4-35b-a3b"));               // the model name your server lists
```

  </TabItem>
</Tabs>

:::note Local models and dashboard generation
Local models are a good fit for data insights and for straightforward dashboard generation. For complex dashboards with several visualizations, the strongest cloud models are still meaningfully more reliable — validate against your own prompts before committing to a fully local setup. Avoid "thinking"/reasoning local models: they struggle to stay within the required JSON schema and are slow on modest hardware.
:::

## Benchmark summary

The recommendations above come from Reveal's ongoing benchmarking. Each model runs two sets of tasks, graded by an independent LLM judge:

- **Dashboard generation:** 43 requests over several sample databases, including a multidimensional (OLAP) cube. They range from single charts to dashboards with several visualizations, calculated fields, filters, and changes to an existing dashboard, and some ask the model to pick the right datasource on its own.
- **Data insights:** 10 analytical questions about the data behind a chart.

The score is how many tasks the model handled **reliably**: a correct result on the majority of attempts. The tables also show:

- **Typical dashboard time** and **typical data insights time:** the median time to build a dashboard (all steps included) or to answer a data insights question.
- **Dashboards with dropped parts:** how often Reveal had to leave out part of the model's answer, such as a field, filter, or visualization it couldn't use, to build a valid dashboard. Lower is better. Small automatic fixes, like completing a field name, aren't counted.
- **Tokens per correct dashboard** and **tokens per correct insights answer:** every token the model used on that workload (input and output, failed attempts included), divided by the number of correct answers. Lower is cheaper. Prices per token differ by provider and model, and tokenizers count the same text differently, so compare these within a provider, or multiply them by your own prices.

Separately, when several datasources were available, every model tested ranked the right one among its top three candidates in at least 10 of 11 cases.

These results replace the ones previously published on this page. Reveal's dashboard generation now builds a dashboard in several focused steps, and the tasks are larger and harder than before, so older scores aren't comparable with these.

The full results for every model tested are below. Find your current model to see how it compares. If it scores poorly on the workload you care about, the models recommended above are drop-in replacements.

### Cloud models

| Model | Provider | Dashboard generation (of 43) | Typical dashboard time | Dashboards with dropped parts | Tokens per correct dashboard | Data insights (of 10) | Typical data insights time | Tokens per correct insights answer |
|-------|----------|:----:|:----:|:----:|:----:|:----:|:----:|:----:|
| GPT-6.3 Astra | OpenAI | 40 | 22 s | 1% | 26K | 10 | 23 s | 5K |
| GPT-6.2 Sol | OpenAI | 40 | 23 s | 4% | 26K | 5 *(provisional)* | 10 s | 5K |
| GPT-6.1 Sol | OpenAI | 41 | 24 s | 3% | 25K | 8 | 27 s | 5K |
| GPT-6.1 Terra | OpenAI | 39 | 26 s | 6% | 27K | 7 | 28 s | 7K |
| GPT-6 Luna | OpenAI | 42 | 29 s | 4% | 28K | 9 | 23 s | 9K |
| **GPT-5.6 Luna** *(recommended)* | OpenAI | 40 | 22 s | 2% | 28K | 9 | 16 s | 7K |
| GPT-4.1 | OpenAI | 28 | 12 s | 18% | 40K | 8 | 6 s | 7K |
| Claude Fable 5.2 | Anthropic | 42 | 42 s | 1% | 42K | 7 *(provisional)* | 40 s | 13K |
| Claude Opus 5.5 | Anthropic | 41 | 30 s | 2% | 40K | 9 | 27 s | 10K |
| Claude Sonnet 5.5 | Anthropic | 41 | 20 s | 3% | 39K | 10 | 24 s | 9K |
| **Claude Haiku 5.5** *(recommended)* | Anthropic | 42 | 22 s | 1% | 42K | 10 | 22 s | 12K |
| **Gemini 4 Hydrogen** *(recommended)* | Google | 43 | 43 s | 2% | 25K | 9 | 54 s | 7K |
| Gemini 4 Neon | Google | 42 | 113 s | 1% | 27K | 9 | 105 s | 7K |
| Gemini 4 Argon | Google | 42 | 46 s | 2% | 27K | 9 | 81 s | 6K |
| Gemini 4 Carbon | Google | 41 | 156 s | 0% | 26K | 9 | 86 s | 6K |
| Mercury 3 | Inception Labs | 37 | 13 s | 6% | 38K | 10 | 11 s | 11K |

Scores marked *provisional* are still being verified and may change. Newer and preview model versions were sometimes captured under early-access conditions, and their scores may not reflect current generally-available behavior.

### Reading the trade-offs

The top scores are close, so speed and cost can matter as much as a task or two:

- **Close scores can hide large cost differences.** Claude Haiku 5.5 gets three more tasks right than GPT-5.6 Luna at the same speed, but uses about 50% more tokens per correct dashboard and per correct insights answer. Gemini 4 Hydrogen and GPT-6.1 Sol use the fewest tokens per correct dashboard, and GPT-6.3 Astra the fewest per correct insights answer, all within a few tasks of the top score. Anthropic's token counts run higher partly because its tokenizer counts more tokens for the same text.
- **The slowest models aren't the most reliable.** Gemini 4 Neon and Gemini 4 Carbon score well, but often take two minutes or more per dashboard and well over a minute per data insights answer, which users notice in an interactive chat.
- **The fastest models drop more.** GPT-4.1 and Mercury 3 answer quickly, but Reveal had to leave out part of their dashboards far more often, which shows up as a requested field or filter missing.

### Open-weight models

These models can be self-hosted or accessed through a hosted-inference provider, using the [custom endpoint](providers-custom-endpoints.md) configuration.

| Model | Dashboard generation (of 43) | Typical dashboard time | Dashboards with dropped parts | Tokens per correct dashboard | Data insights (of 10) | Typical data insights time | Tokens per correct insights answer | Notes |
|-------|:----:|:----:|:----:|:----:|:----:|:----:|:----:|-------|
| **Qwen 4 35B-A3B** *(recommended)* | 26 | 85 s | 9% | 44K | 7 | 43 s | 13K | Self-hosted, 8-bit quantization, thinking turned off |
| Qwen 3.8 27B | 27 | 9 s | 17% | 44K | 4 | 7 s | 29K | Hosted inference, thinking turned off. Fast, but weak on data insights |

Both models get most tasks right at least some of the time, but they are much less consistent than the cloud models. They struggle most with calculated measures (such as a percentage of the total), "top N" requests, relative date ranges, and dashboard-wide filters. Their times depend on the hardware or host: Qwen 4 ran on a single workstation, Qwen 3.8 on a hosted-inference provider. Open-weight scores also depend heavily on quantization, host, and sampling settings, so treat them as indicative of a well-configured run rather than fixed numbers.

:::info A moving target
Model quality shifts every time a provider ships a new version, so treat these figures as a snapshot rather than a permanent ranking. The best way to choose is to test the top candidates against your own data and prompts before you commit.
:::
