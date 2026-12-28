# Same agent. Same tests. Different scores.

**Live at [ybot.wf/trials](https://www.ybot.wf/trials)**

One static page about `trials`, an option I added to
[my fork of TraceRoot's Python SDK](https://github.com/Ybotic/traceroot-py/tree/feat/eval-trials).
Independent project by Yuvraj Mehta, not affiliated with TraceRoot.

Every result on the page is read from `content/` by `lib/data.ts`:

- `content/before`: 4 separate runs of a fake agent, without the change.
- `content/after`: 1 run with `trials=5`.
- `content/tests.txt`: the last line of the SDK's full test run with the change.
- `content/demo.py`: the script that wrote `before` and `after`. No AI model is called.

To rerun the demo (Python 3.11 or newer). It prints the same results every time and rewrites the
files in `content/before` and `content/after`; only ids and timings change:

```bash
pip install "traceroot @ git+https://github.com/Ybotic/traceroot-py@feat/eval-trials"
python content/demo.py before
python content/demo.py after
```

`lib/headline.ts` holds the headline and `lib/links.ts` the links.

```bash
npm install
npm run dev     # http://localhost:3000/trials
npm run lint
npm run build
```

The Outfit font in `assets/` is under the SIL Open Font License (`assets/OFL.txt`).
