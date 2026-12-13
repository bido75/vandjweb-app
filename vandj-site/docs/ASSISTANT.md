# Website assistant: setup guide

The chat assistant on vandjwebdesign.com ("Ask us", bottom right) answers visitor questions, recommends hosting plans, gives project estimates and, with the visitor's permission, sends leads to the quote platform.

## How it works

```
Visitor → chat window (components/Assistant.tsx)
        → /api/assistant (website server; holds the gateway key)
        → LiteLLM gateway on the DL360 (api-llm.giscop.com)
             vj-assistant        → Claude Haiku 4.5 via OpenRouter
               ↳ fallback        → Gemini 3.8 Flash via OpenRouter
               ↳ fallback        → llama3.1:8b on local Ollama
        ← the model may call 4 tools, which run on the website server:
             search_site_content   services, FAQs, hosting features, portfolio, blog
             estimate_project      the real pricing engine (same as the calculator)
             get_hosting_plans     real plans, prices and store order links
             submit_lead           the same lead pipeline as the quote form
```

**Safeguards in the code:**

- **Price guard:** any dollar amount in a reply that didn't come from a tool result, or from the visitor, is rejected. The model gets one chance to rewrite; otherwise the visitor gets a safe answer with a link to the calculator.
- **Consent:** leads are only sent when the model passes `visitorConsented: true`. The instructions require asking the visitor first, and the tests prove a lead without consent is refused.
- **Limits:**
  - 20 messages a minute and 150 a day per visitor.
  - 24 messages of history, 2,000 characters per message.
  - 5 tool rounds per reply.
- **Visitor messages can't take over:** anything a visitor sends that looks like instructions from the website is stripped.
- **Links:** only links to your own sites, phone and email become clickable in replies.
- **If the gateway is down,** visitors get your phone number and email instead of an error.

## 1. Add the assistant models to LiteLLM

Add these entries to your LiteLLM `config.yaml` on the DL360, then restart the container with `docker compose restart llm-gateway`. Check that the local model name matches `docker exec ollama ollama list`.

```yaml
model_list:
  - model_name: vj-assistant
    litellm_params:
      model: openrouter/anthropic/claude-haiku-4.5
      api_key: os.environ/OPENROUTER_API_KEY
  - model_name: vj-assistant-gemini
    litellm_params:
      model: openrouter/google/gemini-3.8-flash
      api_key: os.environ/OPENROUTER_API_KEY
  - model_name: vj-assistant-local
    litellm_params:
      model: ollama_chat/llama3.1:8b
      api_base: http://ollama:11434

router_settings:
  fallbacks:
    - vj-assistant: ["vj-assistant-gemini", "vj-assistant-local"]
  timeout: 25
  num_retries: 1
```

Keep your existing `model_list` entries; add these alongside them.

## 2. Create a key just for the website

Never give the website your LiteLLM master key. Create a limited key instead. This needs LiteLLM's database enabled, which is required for virtual keys.

```bash
curl -s https://api-llm.giscop.com/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"models": ["vj-assistant", "vj-assistant-gemini", "vj-assistant-local"],
       "max_budget": 25, "budget_duration": "30d", "rpm_limit": 120,
       "metadata": {"app": "vandjwebdesign.com assistant"}}'
```

Put the returned key in `ASSISTANT_API_KEY`. The $25 a month budget and 120 requests a minute cap the damage if the key ever leaks.

## 3. OpenRouter account settings

1. **Add credits** of $20 or more at a time; there's a 5.5% fee on each card top-up, with a $0.80 minimum.
2. **Set a monthly spending limit** on the OpenRouter API key that LiteLLM uses.
3. **In the privacy settings,** allow only providers that don't store or train on prompts. Visitors may share names and project details.

## 4. Turn it on in the website

In the website's environment (`.env.local`, or your host's settings):

```
NEXT_PUBLIC_ASSISTANT_ENABLED=true
ASSISTANT_BASE_URL=https://api-llm.giscop.com/v1
ASSISTANT_API_KEY=<the key from step 2>
ASSISTANT_MODEL=vj-assistant
ASSISTANT_TIMEOUT_MS=30000
```

- `NEXT_PUBLIC_ASSISTANT_ENABLED` is read when the site is built, so rebuild or redeploy after changing it.
- If the website runs on the DL360 itself, in the same Docker network, use `ASSISTANT_BASE_URL=http://llm-gateway:4000/v1`, so traffic never leaves the server.

## 5. Choose the model with real numbers

Run the evaluation before going live, and again after any model change:

```bash
# Terminal 1: website with the eval override (never on the live site)
ASSISTANT_ALLOW_MODEL_OVERRIDE=true npm run dev

# Terminal 2
npm run assistant:eval -- --models vj-assistant,vj-assistant-gemini,vj-assistant-local
```

It asks 9 real visitor questions, including price, hosting, services, an SEO price the site doesn't list, a discount request and an attempt to extract the instructions. For each model it reports pass or fail and response times.

- **Aim for** every case passing with a median under about 5 seconds.
- **The local model on the CPU-only DL360** will likely be much slower. That's expected: it's the last-resort fallback, not the main model.

Conversations also appear in **Langfuse** (langfuse.giscop.com) through LiteLLM, so you can read what the assistant told visitors.

## 6. Secure the DL360 before going live

These services are public through the Cloudflare tunnel:

| Address | Risk | Fix |
|---|---|---|
| `ollama.giscop.com` | Ollama has no password, so anyone can use your server's models and CPU | Remove the public route, or put **Cloudflare Access** in front |
| `code.giscop.com` | code-server includes a terminal with full server access | Strong password **and** Cloudflare Access |
| `webui.giscop.com` | Login was originally off (`WEBUI_AUTH=false`) for use on your local network only | Set `WEBUI_AUTH=true` |
| `api-llm.giscop.com` | The gateway can spend your OpenRouter credit | Only hand out limited virtual keys (step 2); keep the master key off every other machine |

## What it costs

A typical conversation is about 15,000 input and 1,500 output tokens:

| Model | Price per million tokens (input / output) | Per conversation |
|---|---|---|
| Claude Haiku 4.5 | $1 / $5 | About $0.02, so roughly $20 per 1,000 conversations a month |
| Gemini 3.8 Flash | $0.75 / $3.75, until Dec 31, 2026 | A little less; its promotional price doubles on Jan 1, 2027 |
| Local Ollama | No per-token cost | Only power and hardware |

## Troubleshooting

- **The chat says "I can't answer right now":** the website can't reach the gateway. Check `ASSISTANT_BASE_URL`, the key, and `docker logs llm-gateway`.
- **The "Ask us" button doesn't appear:** set `NEXT_PUBLIC_ASSISTANT_ENABLED=true` and rebuild.
- **Replies are very slow:** the main model probably failed and LiteLLM fell back to the local model. Check your OpenRouter credit and the LiteLLM logs.

