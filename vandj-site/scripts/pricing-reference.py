import json
import sys
from pathlib import Path

backend = Path(__file__).resolve().parents[2] / "quote-platform" / "backend"
sys.path.insert(0, str(backend))

from pricing import build_document  # noqa: E402

payload = json.load(sys.stdin)
card = payload["card"]
results = []
for case in payload["cases"]:
    result = build_document(case, card)
    results.append({key: result[key] for key in ("min", "total", "max", "deposit")})
json.dump(results, sys.stdout)
