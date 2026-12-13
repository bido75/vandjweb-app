"""Pricing engine. Mirrors frontend/src/lib/pricing.js (the frontend copy is only used
for live previews; the server always recomputes and stores the final document)."""
import math

SYMBOLS = {"USD": "$", "EUR": "€", "GBP": "£", "CAD": "CA$", "AUD": "A$", "NGN": "₦"}


def _round(n):
    return int(math.floor(float(n) + 0.5))


def fmt(n, currency="USD"):
    return f"{SYMBOLS.get(currency, currency + ' ')}{_round(n):,}"


def round_to(n, step=10):
    step = step or 1
    return _round(n / step) * step


def _hours(h):
    return f"{round(h, 2):g}h"


def _find(lst, id_, default):
    return next((x for x in lst if x.get("id") == id_), default)


def item_price_display(item, mode, pages, currency):
    mult = pages if item.get("perPage") else 1
    fixed = float(item.get("fixedPrice") or 0) * mult
    hours = float(item.get("estHours") or 0) * mult
    hourly = float(item.get("hourlyRate") or 0) * hours
    if mode == "hourly":
        s = f"{fmt(hourly, currency)} ({_hours(hours)})"
    elif mode == "both":
        s = f"{fmt(fixed, currency)} / {_hours(hours)}"
    else:
        s = fmt(fixed, currency)
    if item.get("perPage"):
        s += f" × {pages} pages"
    return s


def build_document(inputs, card):
    s = card.get("settings", {})
    cur = s.get("currency", "USD")
    step = float(s.get("roundTo") or 10)
    mode = inputs.get("mode") or "fixed"
    try:
        pages = max(1, int(inputs.get("pagesCount") or 1))
    except (TypeError, ValueError):
        pages = 1
    sel = inputs.get("selections") or {}
    cm = _find(card.get("complexityMultipliers", []), inputs.get("complexity"), {"name": "", "multiplier": 1})
    tm = _find(card.get("timelineMultipliers", []), inputs.get("timeline"), {"name": "", "multiplier": 1})
    cmv = float(cm.get("multiplier") or 1)
    tmv = float(tm.get("multiplier") or 1)

    sections, subtotal, total_hours = [], 0.0, 0.0
    for ph in card.get("phases", []):
        lines = []
        for it in card.get("items", []):
            if it.get("phaseId") != ph.get("id") or not sel.get(it.get("id")):
                continue
            mult = pages if it.get("perPage") else 1
            fixed = float(it.get("fixedPrice") or 0) * mult
            hours = float(it.get("estHours") or 0) * mult
            hourly = float(it.get("hourlyRate") or 0) * hours
            price = hourly if mode == "hourly" else fixed
            total_hours += hours
            lines.append({
                "id": it["id"],
                "name": it.get("name", ""),
                "explanation": it.get("explanation", ""),
                "price": price,
                "hours": hours,
                "priceDisplay": item_price_display(it, mode, pages, cur),
            })
        if lines:
            st = sum(l["price"] for l in lines)
            subtotal += st
            sections.append({
                "id": ph["id"], "name": ph.get("name", ""), "blurb": ph.get("blurb", ""),
                "items": lines, "subtotal": st, "subtotalDisplay": fmt(st, cur),
            })

    raw = subtotal * cmv * tmv
    total = round_to(raw, step)
    lo, hi = round_to(raw * 0.9, step), round_to(raw * 1.1, step)
    dep_pct = float(s.get("depositPct") or 0)
    deposit = round_to(total * dep_pct / 100, step)

    return {
        "sections": sections,
        "mode": mode,
        "pagesCount": pages,
        "subtotal": subtotal,
        "subtotalDisplay": fmt(subtotal, cur),
        "totalHours": round(total_hours, 2),
        "complexity": {"name": cm.get("name", ""), "multiplier": cmv},
        "timeline": {"name": tm.get("name", ""), "multiplier": tmv},
        "total": total,
        "totalDisplay": fmt(total, cur),
        "min": lo,
        "max": hi,
        "showRange": bool(s.get("showRange", True)),
        "rangeDisplay": f"{fmt(lo, cur)} – {fmt(hi, cur)} estimated range",
        "depositPct": dep_pct,
        "deposit": deposit,
        "depositDisplay": f"{dep_pct:g}% deposit due to start: {fmt(deposit, cur)}",
        "validityDays": s.get("validityDays", 30),
        "terms": s.get("terms", ""),
        "companyName": s.get("companyName", ""),
        "currency": cur,
    }
