# v0.15 — Provider Bridge

## Scope
Single text generation, independent of the existing deterministic runtime. No automatic calls, operator integration, factual verification, streaming, billing estimates or durable history. The browser has a typed request/result boundary and checks the returned schema. Node 22+ serves HTTP on loopback 127.0.0.1:4315. Only explicitly allowed UI origins and a custom request header are accepted. This is a development boundary, not authentication against arbitrary local processes or a production security model.

## Configuration
Copy `server/provider.env.example` to `server/provider.env`; fill only the desired provider's key and model ID from the API account. The file is ignored by Git. Never use VITE_ variables for secrets. `node --env-file=server/provider.env server/provider-server.mjs`. For mock only, `node server/provider-server.mjs` without credentials works. In another terminal, `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`. Open the URL Vite prints. For another origin, explicitly configure `SILVANA_UI_ORIGINS` and restart server. Do not expose this server on a network. No auto retry. One request at a time; output caps 256/512/1024/2048, 60s upstream timeout, 16000 UTF-16 code units of prompt, 100000 bytes body. Confirm external requests individually. Provider configuration is not a live connection test. Abort/disconnect is best effort and may still incur charges.

## Adapter reference
- OpenAI Chat Completions: https://platform.openai.com/docs/api-reference/chat/create ; uses max_completion_tokens; store:false; text only.
- Anthropic Messages: https://docs.anthropic.com/en/api/messages ; uses max_tokens; API header 2023-06-01; text blocks only.
- Gemini GenerateContent: https://ai.google.dev/api/generate-content ; uses maxOutputTokens and x-goog-api-key; excludes thought parts.
Model ID chosen by user, no default paid model. Availability and exact supported parameters depend on account and model. This build implements REST mappings; live credentials not used in validation.

## Result
Request ID for each successful attempt, requested and reported model, upstream response ID where available, finish reason, duration, provider-reported input/output/total token counters where available. Counters have provider-specific meanings, e.g. cache categories and reasoning usage are not normalized into a common billable total. Anthropic total intentionally null; cost null for external providers, zero for mock. Mock echo is bounded in characters, not a token generation engine. UI retains last 20 successful results per mounted panel; failed requests show a transient error, not a persistent attempt trace. Raw error bodies not forwarded. Unverified output stays in live panel, separate from local snapshots and cognitive graph. No keys or outputs written to disk by bridge. Data is sent to external providers only after confirmation; upstream retention subject to provider policy.

## Validation
`node tests/provider.test.mjs` checks mock, request mapping, fixture normalization for three adapters, errors, timeout, and real loopback HTTP transport with simulated upstream. Existing twelve model tests rerun. Full Vite build/browser and live provider responses pending.
