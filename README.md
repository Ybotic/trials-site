# Same agent. Same tests. Different scores.

**Live at [ybot.wf/trials](https://www.ybot.wf/trials)**

One static page about `trials`, an option I added to
my forks of TraceRoot's [Python](https://github.com/Ybotic/traceroot-py/tree/feat/eval-trials) and
[TypeScript](https://github.com/Ybotic/traceroot-ts/tree/feat/eval-trials) SDKs.
Independent project by Yuvraj Mehta, not affiliated with TraceRoot.

Every result on the page is read from `content/` by `lib/data.ts`:

- `content/before`: 4 separate runs of a fake agent, without the change.
- `content/after`: 1 run with `trials=5`.
- `content/more`: 1 run with `trials=20`.
- `content/demo.py`: the script that wrote those three. It uses a fake agent, not an AI model.
- `content/real-model`: the same cases answered by a real model, Qwen2.5 1.5B, with every reply.
- `content/real_model.py`: the script that wrote `real-model`. It explains how to start the model.
- `content/tests-*.txt`: the end of each SDK's full test run with the change.

To rerun the demo (Python 3.11 or newer). It prints the same results every time and rewrites the
files in `content/before`, `content/after` and `content/more`; only ids and timings change:

```bash
pip install "traceroot @ git+https://github.com/Ybotic/traceroot-py@feat/eval-trials"
python content/demo.py before
python content/demo.py after
python content/demo.py more
```

`lib/headline.ts` holds the headline and `lib/links.ts` the links.

```bash
npm install
npm run dev     # http://localhost:3000/trials
npm run lint
npm run build
```

The Outfit font in `assets/` is under the SIL Open Font License (`assets/OFL.txt`).
