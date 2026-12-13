# Assistant tests

`mock_llm.py` is a scripted stand-in for an OpenAI-compatible model gateway. It uses the
assistant's tools like a real model, and in some scenarios misbehaves on purpose (invents
prices, skips consent) to prove the website's safeguards work.

```bash
# 1. Stand-in model
python3 tests/assistant/mock_llm.py 4010 &

# 2. Website pointed at it (quote platform optional: add QUOTE_API_URL/QUOTE_API_SITE_KEY to test lead delivery)
NEXT_PUBLIC_ASSISTANT_ENABLED=true npm run build
NEXT_PUBLIC_ASSISTANT_ENABLED=true ASSISTANT_BASE_URL=http://127.0.0.1:4010/v1 ASSISTANT_API_KEY=sk-test-website-key npm start &

# 3. Scenarios. The first argument is the estimate range the pricing engine gives for a
#    6-page static site (currently "$3,200 – $3,910"); the second is the quote platform's
#    SQLite database, if it is running.
python3 tests/assistant/scenarios.py '$3,200 – $3,910' /path/to/quotes.db
```

Expected: every check passes. Also run `npm run assistant:eval` against the real gateway (see `docs/ASSISTANT.md`).

