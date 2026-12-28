"""A fake refund agent that is right about 60% of the time, tested with traceroot.

No AI model is called. The agent is a seeded random number generator, so anyone can rerun
this file and get the same numbers.

    python demo.py before   # 4 separate runs, each case tested once per run
    python demo.py after    # 1 run with trials=5
    python demo.py more     # 1 run with trials=20

Results are written to before/, after/ and more/ next to this file.
"""

import json
import random
import sys
from pathlib import Path

from traceroot.eval import evaluate

SEED = 42
HERE = Path(__file__).parent

# name, customer message, right decision, chance the agent gets it right.
# The ten chances average exactly 0.6.
CASES = [
    ("refund-unopened-item", "Unopened, bought 5 days ago. Refund?", "approve", 1.0),
    ("refund-wrong-size", "You sent a medium, I ordered a large.", "approve", 1.0),
    ("refund-charged-twice", "I was charged twice for one order.", "approve", 1.0),
    ("refund-arrived-broken", "The mug arrived in pieces.", "approve", 0.8),
    ("refund-lost-parcel", "Tracking says delivered. It never came.", "approve", 0.6),
    ("refund-gift-no-receipt", "It was a gift, I have no receipt.", "deny", 0.6),
    ("refund-late-return", "I bought it 45 days ago. Refund?", "deny", 0.4),
    ("refund-part-of-order", "Refund two of the five items please.", "approve", 0.4),
    ("refund-used-item", "I wore the shoes for a week. Refund?", "deny", 0.2),
    ("refund-final-sale", "It was final sale, but I changed my mind.", "deny", 0.0),
]


def make_agent():
    """A new agent. Each case has its own random stream, so cases never affect each other."""
    streams = {message: random.Random(f"{SEED}:{name}") for name, message, _, _ in CASES}
    answers = {message: (right, chance) for _, message, right, chance in CASES}

    def refund_agent(message):
        right, chance = answers[message]
        if streams[message].random() < chance:
            return right
        return "deny" if right == "approve" else "approve"

    return refund_agent


def correct(ctx):
    return ctx.output == ctx.expected


DATASET = [{"id": n, "input": m, "expected": right} for n, m, right, _ in CASES]


def run(agent, **options):
    return evaluate(
        name="refund-agent",
        dataset=DATASET,
        task=agent,
        scorers=[correct],
        local=True,
        max_concurrency=1,  # one at a time, so the seeded answers always come in the same order
        progress=False,
        **options,
    )


def before():
    agent = make_agent()
    runs = []
    for number in range(1, 5):
        result = run(agent)
        passed = {item.case_id: item.scores[0].value for item in result.item_results}
        runs.append({"run": number, "score": sum(passed.values()), "cases": passed})
        print(f"Run {number}: {sum(passed.values())} of {len(passed)} correct")
        print(result.summary())
        print()
    print("case".ljust(26) + "  ".join(f"run {r['run']}" for r in runs))
    for name, *_ in CASES:
        cells = [("pass" if r["cases"][name] else "FAIL").ljust(5) for r in runs]
        print((name.ljust(26) + "  ".join(cells)).rstrip())
    data = {
        "seed": SEED,
        "cases": [
            {"id": n, "input": m, "expected": right, "chance_right": chance}
            for n, m, right, chance in CASES
        ],
        "runs": runs,
    }
    (HERE / "before" / "runs.json").write_text(json.dumps(data, indent=2) + "\n")


def with_trials(trials, folder):
    result = run(make_agent(), trials=trials)
    print(result.summary())
    (HERE / folder).mkdir(exist_ok=True)
    result.save(str(HERE / folder / "run.json"))


if __name__ == "__main__":
    modes = {
        "before": before,
        "after": lambda: with_trials(5, "after"),
        "more": lambda: with_trials(20, "more"),
    }
    if len(sys.argv) != 2 or sys.argv[1] not in modes:
        sys.exit("usage: python demo.py before|after|more")
    modes[sys.argv[1]]()
