"""The refund test again, with a real AI model answering instead of the fake agent.

The model is Qwen2.5 1.5B Instruct, a small open model that runs on a laptop. Start it first
(llama-server is part of llama.cpp):

    llama-server -hf Qwen/Qwen2.5-1.5B-Instruct-GGUF:q4_k_m --port 8080

then:

    python real_model.py decide     # the model gives only a decision
    python real_model.py explain    # the model gives a reason first, then a decision

Each does 4 separate runs, then 1 run with trials=5. Both use the same settings, and both
results are published, with every reply the model gave.

The sampling settings are the ones the model's authors publish with it. Every attempt uses a new
seed (1, 2, 3, ...), so the model is free to answer differently each time. Running it
again can give different results.

An earlier version asked for free text and misread some replies, so its results were thrown away.
"""

import collections
import json
import sys
import urllib.request
from pathlib import Path

from demo import CASES, DATASET
from traceroot.eval import evaluate

HERE = Path(__file__).parent
URL = "http://127.0.0.1:8080/v1/chat/completions"
SAMPLING = {"temperature": 0.7, "top_p": 0.8, "top_k": 20, "repeat_penalty": 1.1}
POLICY = """You decide refund requests for an online shop.

Approve when:
- the shop made a mistake: wrong item, damaged item, lost parcel, or charged twice
- the item is unused and was bought in the last 30 days
- the customer wants a refund for only part of an order

Deny when:
- the item was used
- the item was final sale
- the item was bought more than 30 days ago
- the item was a gift and there is no receipt
"""
DECISION = {"type": "string", "enum": ["approve", "deny"]}
# What the model must reply with, in this order. The server enforces it, so a decision is always
# exactly "approve" or "deny" and never has to be guessed from free text.
STYLES = {
    "decide": {"decision": DECISION},
    "explain": {"reason": {"type": "string"}, "decision": DECISION},
}


def make_agent(style):
    fields = STYLES[style]
    schema = {"type": "object", "properties": fields, "required": list(fields)}
    instruction = f"Reply with JSON: {', '.join(fields)}. Keep any reason to two short sentences."
    seeds = collections.Counter()

    def refund_agent(message):
        seeds[message] += 1
        body = {
            "messages": [
                {"role": "system", "content": f"{POLICY}\n{instruction}"},
                {"role": "user", "content": message},
            ],
            "max_tokens": 300,
            "response_format": {"type": "json_schema", "json_schema": {"schema": schema}},
            "seed": seeds[message],
            **SAMPLING,
        }
        request = urllib.request.Request(
            URL, json.dumps(body).encode(), {"Content-Type": "application/json"}
        )
        with urllib.request.urlopen(request, timeout=120) as response:
            reply = json.load(response)["choices"][0]["message"]["content"]
        return json.loads(reply)

    return refund_agent


def correct(ctx):
    return ctx.output["decision"] == ctx.expected


def run(agent, **options):
    return evaluate(
        name="refund-agent-qwen",
        dataset=DATASET,
        task=agent,
        scorers=[correct],
        local=True,
        max_concurrency=1,
        progress=False,
        **options,
    )


def separate_runs(style, folder):
    agent = make_agent(style)
    runs = []
    for number in range(1, 5):
        result = run(agent)
        if result.errored:
            sys.exit(f"an attempt failed: {result.errors()[0].error}")
        passed = {item.case_id: item.scores[0].value for item in result.item_results}
        answers = {item.case_id: item.output for item in result.item_results}
        runs.append(
            {"run": number, "score": sum(passed.values()), "cases": passed, "answers": answers}
        )
        print(f"Run {number}: {sum(passed.values())} of {len(passed)} correct")
    print()
    print("case".ljust(26) + "  ".join(f"run {r['run']}" for r in runs))
    for name, *_ in CASES:
        cells = [("pass" if r["cases"][name] else "FAIL").ljust(5) for r in runs]
        print((name.ljust(26) + "  ".join(cells)).rstrip())
    (folder / "runs.json").write_text(json.dumps({"runs": runs}, indent=2) + "\n")


def with_trials(style, folder):
    result = run(make_agent(style), trials=5)
    print(result.summary())
    result.save(str(folder / "run.json"))


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in STYLES:
        sys.exit("usage: python real_model.py decide|explain")
    chosen = sys.argv[1]
    out = HERE / "real-model" / chosen
    out.mkdir(parents=True, exist_ok=True)
    separate_runs(chosen, out)
    print()
    with_trials(chosen, out)
