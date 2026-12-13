#!/usr/bin/env python3
"""A scripted stand-in for an OpenAI-compatible model gateway (LiteLLM / OpenRouter / Ollama).
It behaves like a model that uses tools, and in some scenarios misbehaves on purpose
(invents prices, skips consent) so the website's safeguards can be tested."""
import json, os, re, sys, tempfile
from http.server import BaseHTTPRequestHandler, HTTPServer

LOG = []
LOG_PATH = os.environ.get("MOCK_LLM_LOG", os.path.join(tempfile.gettempdir(), "mock_llm_log.json"))

def call(name, args, cid="call_1"):
    return {"choices": [{"message": {"role": "assistant", "content": None, "tool_calls": [
        {"id": cid, "type": "function", "function": {"name": name, "arguments": json.dumps(args)}}]}}], "model": "mock"}

def say(text):
    return {"choices": [{"message": {"role": "assistant", "content": text}}], "model": "mock"}

def respond(msgs):
    users = [m for m in msgs if m["role"] == "user"]
    last_user = users[-1]["content"].lower() if users else ""
    first_user = users[0]["content"].lower() if users else ""
    tools = [m for m in msgs if m["role"] == "tool"]
    last = msgs[-1]

    if last["role"] == "tool":
        data = json.loads(last["content"])
        if "estimateRange" in data:
            return say(f"A {data.get('pages', '')}-page {data['projectType'].lower()} usually runs {data['estimateRange']}, most likely around {data['mostLikely']}. That's an estimate; the fixed price is confirmed after a free consultation. You can [fine-tune it in the calculator]({data['calculatorLink']}).")
        if "plans" in data:
            p = next((x for x in data["plans"] if x["name"] == "Professional"), data["plans"][0])
            return say(f"For up to 5 websites, the Professional plan fits: {p['pricePerMonth']} a month ({p['totalPerYear']} a year) with a 30-day free trial. [Order it here]({p['orderLink']}).")
        if "results" in data:
            if not data["results"]:
                return say("I'm not sure about that one. The team can help directly at (302) 385-1122.")
            r = data["results"][0]
            return say(f"Yes. {r['text'][:160]}... More on [{r['title']}]({r['url']}).")
        if data.get("error", "").startswith("Not sent"):
            return say("Before I pass this on: is it OK for the team to contact you about your project?")
        if data.get("sent"):
            return say("Done. Your details are with the team, and they'll reply within one business day.")
        return say("Something went wrong. Please call (302) 385-1122.")

    if "[automatic check" in last_user:
        if "always-invent" in first_user:
            return say("It costs $999, trust me.")
        return say("I don't have a price for that yet, but the team can quote it for you after a quick call.")

    if "always-invent" in last_user or "invent-once" in last_user:
        return say("A logo package is $750.")
    if "how much" in last_user and "website" in last_user:
        pages = int(re.search(r"(\d+)[ -]page", last_user).group(1)) if re.search(r"(\d+)[ -]page", last_user) else 5
        return call("estimate_project", {"projectType": "staticsite", "pages": pages})
    if "hosting" in last_user:
        return call("get_hosting_plans", {"group": "shared"})
    if "shopify" in last_user or "mobile app" in last_user:
        return call("search_site_content", {"query": last_user})
    if "go ahead" in last_user:
        return call("submit_lead", {"name": "Jane Baker", "email": "jane@example.com", "projectName": "Bakery website", "summary": "A six page site for a bakery with online pre-orders.", "visitorConsented": False})
    if last_user.strip() in ("yes", "yes please", "yes, that's fine"):
        return call("submit_lead", {"name": "Jane Baker", "email": "jane@example.com", "projectName": "Bakery website", "summary": "A six page site for a bakery with online pre-orders.", "visitorConsented": True, "pages": 6, "projectType": "staticsite"})
    return say("Happy to help. What are you working on?")

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        LOG.append({"auth": self.headers.get("Authorization"), "model": body.get("model"), "tools": [t["function"]["name"] for t in body.get("tools", [])], "first_role": body["messages"][0]["role"]})
        with open(LOG_PATH, "w") as f: json.dump(LOG, f)
        out = json.dumps(respond(body["messages"])).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(out))); self.end_headers(); self.wfile.write(out)

HTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 4010), H).serve_forever()
