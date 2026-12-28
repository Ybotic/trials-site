import { CopyButton } from "@/components/copy-button";
import { Mark } from "@/components/mark";
import { Results } from "@/components/results";
import { ThemeToggle } from "@/components/theme-toggle";
import { data, type RealModel } from "@/lib/data";
import { HEADLINE } from "@/lib/headline";
import {
  CODE_URL,
  GITHUB_URL,
  INSTALL,
  REAL_MODEL_URL,
  RESUME_URL,
  TRACEROOT_URL,
  TS_CODE_URL,
} from "@/lib/links";

const total = data.cases.length;
const LINK = "font-medium text-accent underline underline-offset-4 hover:decoration-2";

function Arrow() {
  // The variation selector keeps phones from drawing the arrow as an emoji.
  return <span aria-hidden="true">{"\u2197\uFE0E"}</span>;
}

function Grid() {
  return (
    <div className="card mt-8">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">
          Each case in each of the {data.scores.length} runs: pass or fail
        </caption>
        <thead>
          <tr className="text-[15px]">
            <th scope="col" className="pb-3 font-medium">
              Case
            </th>
            {data.scores.map((_, index) => (
              <th key={index} scope="col" className="w-9 pb-3 text-center font-medium sm:w-28 sm:text-left">
                <span className="sr-only sm:not-sr-only">Run </span>
                {index + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.cases.map((result) => {
            const flipped = new Set(result.runs).size > 1;
            return (
              <tr key={result.id} className="border-t border-rule">
                <th scope="row" className="py-3 pr-2 font-normal">
                  <span className="font-mono text-[13px] leading-5 text-main sm:text-sm">{result.id}</span>
                  {flipped && (
                    <span className="mt-1 block w-fit rounded-full bg-warm px-2.5 py-0.5 text-[13px] font-medium text-warm-ink lg:mt-0 lg:ml-3 lg:inline-block">
                      changed
                    </span>
                  )}
                </th>
                {result.runs.map((passed, index) => (
                  <td key={index} className="py-3">
                    <span
                      className={`flex items-center justify-center gap-2 font-medium sm:justify-start ${passed ? "text-approve" : "text-deny"}`}
                    >
                      <Mark kind={passed ? "pass" : "fail"} />
                      <span className="sr-only sm:not-sr-only">{passed ? "Pass" : "Fail"}</span>
                    </span>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-main text-main">
            <th scope="row" className="pt-4 font-bold">
              Score
            </th>
            {data.scores.map((score, index) => (
              <td key={index} className="pt-4 text-center font-bold sm:text-left">
                {score}
                <span className="sr-only sm:not-sr-only"> of {total}</span>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

const PYTHON = `from traceroot.eval import evaluate

result = evaluate(
    name="refund-agent",
    dataset=cases,
    task=refund_agent,
    scorers=[correct],
    local=True,
    trials=${data.trials},
)
print(result.summary())`;

const TYPESCRIPT = `import { evaluate } from '@traceroot-ai/traceroot';

const result = await evaluate({
  name: 'refund-agent',
  dataset: cases,
  task: refundAgent,
  scorers: [correct],
  local: true,
  trials: ${data.trials},
});
console.log(result.summary());`;

function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="min-w-0 rounded-3xl bg-dark py-6 text-on-dark">
      <div className="flex items-center justify-between gap-4 px-6 sm:px-8">
        <h3 className="label text-on-dark">{title}</h3>
        <CopyButton text={code} label={`Copy: ${title}`} />
      </div>
      <pre
        role="region"
        aria-label={title}
        tabIndex={0}
        className="mt-4 overflow-x-auto font-mono text-sm leading-7 focus-visible:outline-on-dark"
      >
        {code.split("\n").map((line, index) => (
          <span
            key={index}
            className={`block w-max min-w-full px-6 sm:px-8 ${/^\s+trials/.test(line) ? "bg-warm font-semibold text-warm-ink" : ""}`}
          >
            {line || " "}
          </span>
        ))}
      </pre>
    </div>
  );
}

function RealModelCard({ title, result, children }: { title: string; result: RealModel; children: React.ReactNode }) {
  return (
    <div className="card min-w-0">
      <h3 className="card-title">{title}</h3>
      <ul aria-label="Scores of the four runs" className="mt-6 grid grid-cols-4 gap-2">
        {result.scores.map((score, index) => (
          <li key={index}>
            <span className="block text-[15px]">Run {index + 1}</span>
            <span className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-none font-bold tracking-[-0.03em] text-main">
              {score}
            </span>
            <span className="sr-only"> of {total}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 border-t border-rule pt-6">{children}</div>
    </div>
  );
}

function RealModelSection() {
  const { decide, explain } = data.realModel;
  return (
    <section aria-labelledby="real" className="mt-20 sm:mt-28">
      <h2 id="real" className="section-title">
        It happens with a real AI model too
      </h2>
      <p className="mt-4 max-w-[640px] text-[17px]">
        I gave the same {total} cases and a written refund policy to Qwen2.5 1.5B, a small open AI model, on my own
        computer. I tried two ways of asking, {decide.scores.length} runs each, then once more with trials=
        {data.trials}.
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <RealModelCard title="Asked for a decision" result={decide}>
          <p>
            The score moved between runs. Trials found {decide.unreliable.length} unreliable cases:
          </p>
          <ul className="mt-4 space-y-3">
            {decide.unreliable.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <span className="font-mono text-sm text-main">{c.id}</span>
                <span className="flex items-center gap-2 rounded-full bg-warm py-1 pr-3 pl-1 text-[15px] font-medium text-warm-ink">
                  <Mark kind="mixed" />
                  Passed {c.passes} of {c.trials}
                </span>
              </li>
            ))}
          </ul>
        </RealModelCard>
        <RealModelCard title="Asked for a reason first" result={explain}>
          <p>
            The score didn&rsquo;t move, and trials found {explain.unreliable.length} unreliable cases. But the same{" "}
            {explain.alwaysFailed} cases were wrong every time, so stable doesn&rsquo;t mean correct.
          </p>
        </RealModelCard>
      </div>
      <p className="mt-4 max-w-[640px]">
        This is one small test, not proof that one way of asking is better.{" "}
        <a className={LINK} href={REAL_MODEL_URL}>
          See the script <Arrow />
        </a>
      </p>
    </section>
  );
}

const STEPS = [
  {
    title: `Run each case ${data.trials} times`,
    body: "Every attempt runs the agent and the checks again, on its own copy of the question.",
  },
  {
    title: "Check every answer",
    body: "Each attempt is marked right or wrong. A crash counts as not passed and is listed separately.",
  },
  {
    title: "Show what changed",
    body: "Same result every time: stable. Mixed results: unreliable, and listed with the least reliable first.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-[1200px] p-3 sm:p-6">
      <main>
        <section>
          <div className="card flex flex-col justify-between gap-12 sm:min-h-[26rem]">
            <div className="flex items-center justify-between gap-4">
              <p className="label">An option I built for TraceRoot&rsquo;s SDKs</p>
              <ThemeToggle />
            </div>
            <div>
              <h1 className="font-display text-[clamp(44px,6vw,88px)] leading-[0.95] font-bold tracking-[-0.03em] text-main">
                {HEADLINE.map((line) => (
                  <span key={line} className="block">
                    {line}{" "}
                  </span>
                ))}
              </h1>
              <p className="mt-8 max-w-[560px] text-[clamp(17px,1.6vw,20px)] leading-normal">
                Testing each case once can&rsquo;t tell you which score to trust.
              </p>
            </div>
          </div>
          <ul aria-label="Scores of the four runs" className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {data.scores.map((score, index) => (
              <li key={index} className="card">
                <p className="label">Run {index + 1}</p>
                <p className="mt-4 text-[17px]">
                  <span className="font-display text-[clamp(4rem,9vw,7rem)] leading-none font-bold tracking-[-0.04em] text-main">
                    {score}
                  </span>{" "}
                  of {total}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="problem" className="mt-20 sm:mt-28">
          <h2 id="problem" className="section-title">
            The answers keep changing
          </h2>
          <p className="mt-4 max-w-[640px] text-[17px]">
            AI agents can answer the same question differently each time. This demo uses a fake agent that decides
            customer refunds. Nothing about it changed between runs, but the result changed in {data.flipped} of the{" "}
            {total} cases.
          </p>
          <Grid />
        </section>

        <section aria-labelledby="fix" className="mt-20 sm:mt-28">
          <h2 id="fix" className="section-title">
            Ask {data.trials} times, not once
          </h2>
          <p className="mt-4 max-w-[640px] text-[17px]">
            <a className={LINK} href={TRACEROOT_URL}>
              TraceRoot <Arrow />
            </a>{" "}
            helps teams test AI agents. Its SDKs, the code its users install, test each case once. I added an option that repeats every case and
            points out the ones that don&rsquo;t always pass or always fail.
          </p>
          <div className="mt-8">
            <Results
              cases={data.cases}
              score={data.scores[0]}
              unreliable={data.unreliable}
              outputs={{ before: data.beforeOutput, after: data.afterOutput }}
            />
          </div>
          <div className="mt-4 rounded-3xl bg-block p-6 text-white sm:p-8">
            <p className="card-title max-w-3xl text-white sm:text-[32px]">
              {data.luckyPasses} of the {data.scores[0]} passes in Run 1 came from cases that fail some of the time. One
              run hides that.
            </p>
          </div>
        </section>

        <RealModelSection />

        <section aria-labelledby="code" className="mt-20 sm:mt-28">
          <h2 id="code" className="section-title">
            One line to turn it on
          </h2>
          <p className="mt-4 max-w-[640px] text-[17px]">
            Set <code className="font-mono text-[0.9em] text-main">trials</code> on a local run. Local means nothing is sent to
            TraceRoot. Both SDKs print the same report. It&rsquo;s in my branches, not in the official packages.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <CodeBlock title="Python" code={PYTHON} />
            <CodeBlock title="TypeScript" code={TYPESCRIPT} />
          </div>
          <div className="mt-4">
            <CodeBlock title="Install my Python branch" code={INSTALL} />
          </div>
        </section>

        <section aria-labelledby="how" className="mt-20 sm:mt-28">
          <h2 id="how" className="section-title">
            How it works
          </h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="card flex flex-col justify-between gap-12 md:min-h-72">
                <p className="label">Step {index + 1}</p>
                <div>
                  <h3 className="card-title">{step.title}</h3>
                  <p className="mt-3">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 max-w-[640px]">
            With the change, both full test suites pass: {data.tests.python} tests in Python and{" "}
            {data.tests.typescript} in TypeScript. That includes the tests I added. The existing tests are unchanged.
          </p>
        </section>

        <section aria-labelledby="limits" className="mt-20 sm:mt-28">
          <h2 id="limits" className="section-title">
            What it doesn&rsquo;t do
          </h2>
          <ul className="card mt-8 space-y-6 text-[17px] *:max-w-3xl">
            <li>
              <strong className="font-semibold text-main">The tests here are small.</strong> The main demo uses a fake
              agent, a script that picks right or wrong answers at random, so anyone can repeat it exactly. The real
              model is a small one, with {total} made-up cases. I haven&rsquo;t tried it on a company&rsquo;s agent.
            </li>
            <li>
              <strong className="font-semibold text-main">Local runs only for now.</strong> TraceRoot&rsquo;s platform
              stores one result per case, so uploaded trials would overwrite each other. That needs a change on their
              server, so the option refuses to upload. It doesn&rsquo;t work with their command-line tool yet either.
            </li>
            {data.falseComfort && (
              <li>
                <strong className="font-semibold text-main">A few trials can miss things.</strong> The fake agent gets{" "}
                <code className="font-mono text-[0.9em] text-main">{data.falseComfort.id}</code> right{" "}
                {data.falseComfort.percent}% of the time, and it passed all {data.trials} attempts. With{" "}
                {data.falseComfort.trials} trials it passed {data.falseComfort.passes} and was caught. More trials find
                more, but cost more.
              </li>
            )}
          </ul>
        </section>
      </main>

      <footer className="warm mt-20 flex min-h-64 flex-col justify-between gap-12 rounded-3xl bg-warm p-6 text-warm-ink sm:mt-28 sm:p-8">
        <p className="text-warm-label">Independent project by Yuvraj Mehta, not affiliated with TraceRoot.</p>
        <ul className="flex flex-wrap gap-x-12 gap-y-5">
          {[
            { label: "Python code", url: CODE_URL },
            { label: "TypeScript code", url: TS_CODE_URL },
            { label: "github.com/Ybotic", url: GITHUB_URL },
            { label: "Resume", url: RESUME_URL },
          ].map(
            ({ label, url }) =>
              url && (
                <li key={label}>
                  <a className="card-title lift inline-block text-warm-ink hover:text-accent max-[359px]:text-2xl" href={url}>
                    {label}&nbsp;<Arrow />
                  </a>
                </li>
              ),
          )}
        </ul>
      </footer>
    </div>
  );
}
