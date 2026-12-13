# Local CPU assistant

Ollama runs beside the website in Docker, so the application stays small and responsive. The default model is `gemma3:270m` (about 292 MB), selected for slow CPU-only machines. `gemma3:1b` (about 815 MB) or `phi4-mini` (about 2.5 GB) give stronger writing on faster hardware.

1. Copy `.env.example` to `.env` and choose an unused `OLLAMA_PORT`.
2. Run `docker compose --profile setup up -d` once to download the selected model.
3. Follow the download with `docker compose logs -f model-download` until it says `Model ready`. Normal restarts use `docker compose up -d` and do not rerun the download job.
4. Configure `vandj-site/.env.local`:

```ini
NEXT_PUBLIC_ASSISTANT_ENABLED=true
ASSISTANT_ENABLED=true
ASSISTANT_MODE=grounded
ASSISTANT_BASE_URL=http://localhost:11434/v1
ASSISTANT_API_KEY=
ASSISTANT_MODEL=gemma3:270m
ASSISTANT_TIMEOUT_MS=120000
```

If you changed `OLLAMA_PORT`, use the same port in `ASSISTANT_BASE_URL`. Restart the website, then run `npm run assistant:check -- http://localhost:3001`.

Grounded mode performs pricing, hosting, and site searches in the website server. The model only turns those verified facts into a short answer. If Ollama is unavailable, the assistant still returns a basic answer from the same data.
