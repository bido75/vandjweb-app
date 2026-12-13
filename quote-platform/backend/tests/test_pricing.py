import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

from pricing import build_document  # noqa: E402

with open(os.path.join(HERE, "..", "seed_data.json"), encoding="utf-8") as f:
    CARD = json.load(f)


def _inputs(**kw):
    base = {"mode": "fixed", "complexity": "simple", "timeline": "standard", "pagesCount": 1, "selections": {}}
    base.update(kw)
    return base


def test_static_site_priced_per_page():
    doc = build_document(_inputs(pagesCount=5, selections={"staticpage": True}), CARD)
    assert doc["subtotal"] == 250 * 5
    assert doc["total"] == 1250
    assert "× 5 pages" in doc["sections"][0]["items"][0]["priceDisplay"]


def test_multipliers_apply_to_total():
    doc = build_document(_inputs(complexity="standard", timeline="urgent", selections={"requirements": True}), CARD)
    assert doc["total"] == 1170  # 600 × 1.3 × 1.5


def test_hourly_mode_uses_rate_times_hours():
    doc = build_document(_inputs(mode="hourly", selections={"requirements": True}), CARD)
    assert doc["total"] == 600  # $100/h × 6h


def test_deposit():
    doc = build_document(_inputs(selections={"requirements": True}), CARD)
    assert doc["deposit"] == 300
