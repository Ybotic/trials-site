"use client";

import { useState } from "react";
import { Mark } from "@/components/mark";
import type { Case } from "@/lib/data";

type Version = "before" | "after";

const OPTIONS: { value: Version; label: string }[] = [
  { value: "before", label: "Before" },
  { value: "after", label: "After" },
];

const PILL = "flex w-fit items-center gap-2 rounded-full py-1 pr-3 pl-1 text-[15px] font-medium";

function SingleResult({ passed }: { passed: boolean }) {
  return (
    <span className={`${PILL} ${passed ? "bg-approve-soft text-approve" : "bg-deny-soft text-deny"}`}>
      <Mark kind={passed ? "pass" : "fail"} />
      {passed ? "Pass" : "Fail"}
    </span>
  );
}

function TrialsResult({ result }: { result: Case }) {
  if (!result.stable) {
    return (
      <span className={`${PILL} bg-warm text-warm-ink`}>
        <Mark kind="mixed" />
        Passed {result.passes} of {result.attempts.length}
      </span>
    );
  }
  const passed = result.passes > 0;
  return (
    <span className={`${PILL} ${passed ? "bg-approve-soft text-approve" : "bg-deny-soft text-deny"}`}>
      <Mark kind={passed ? "pass" : "fail"} />
      Stable: {passed ? "passed" : "failed"} all {result.attempts.length}
    </span>
  );
}

function Attempts({ result, id }: { result: Case; id: string }) {
  return (
    <div id={id} className="pb-6">
      <p>
        Customer: <span className="text-main">&ldquo;{result.message}&rdquo;</span> Right answer:{" "}
        <span className="font-medium text-main">{result.expected}</span>.
      </p>
      <ol className="mt-4 grid gap-2 sm:grid-cols-5">
        {result.attempts.map((attempt, index) => (
          <li
            key={index}
            style={{ animationDelay: `${index * 110}ms` }}
            className={`attempt flex items-center gap-3 rounded-2xl p-3 sm:flex-col sm:items-start ${attempt.passed ? "bg-approve-soft text-approve" : "bg-deny-soft text-deny"}`}
          >
            <Mark kind={attempt.passed ? "pass" : "fail"} />
            <span className="flex flex-1 justify-between gap-x-3 max-[359px]:flex-col sm:flex-col">
              <span>Attempt {index + 1}</span>
              <span className="font-semibold">
                {attempt.passed ? "Right" : "Wrong"}: {attempt.answer}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Results({
  cases,
  score,
  unreliable,
  outputs,
}: {
  cases: Case[];
  score: number;
  unreliable: number;
  outputs: Record<Version, string>;
}) {
  const [version, setVersion] = useState<Version>("after");
  const [open, setOpen] = useState<string | null>(cases.find((c) => !c.stable)?.id ?? null);
  const after = version === "after";

  return (
    <div>
      <div className="card">
        <fieldset className="min-w-0">
          <legend className="sr-only">Show results before or after the change</legend>
          <div className="flex w-fit rounded-full bg-page p-1">
            {OPTIONS.map((option) => (
              <label
                key={option.value}
                className="cursor-pointer rounded-full px-5 py-2 font-medium text-body hover:text-accent has-checked:bg-main has-checked:text-card has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  className="sr-only"
                  name="version"
                  value={option.value}
                  checked={version === option.value}
                  onChange={() => setVersion(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div aria-live="polite" className="mt-10">
          <p className="font-display text-[clamp(32px,4.5vw,56px)] leading-none font-bold tracking-[-0.03em] text-main">
            {after ? `${unreliable} of ${cases.length} can\u2019t be trusted.` : `${score} of ${cases.length} passed.`}
          </p>
          <p className="mt-4 max-w-2xl text-[17px]">
            {after
              ? `One run with trials=${cases[0].attempts.length}. Select a case to see every attempt.`
              : "One normal run, with each case tested once. It looks like any other score, and nothing warns you."}
          </p>
        </div>

        <ul className="mt-8">
          {cases.map((result) => {
            const expanded = after && open === result.id;
            const panel = `attempts-${result.id}`;
            return (
              <li key={result.id} className="border-t border-rule">
                {after ? (
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={expanded ? panel : undefined}
                    onClick={() => setOpen(expanded ? null : result.id)}
                    className="flex min-h-14 w-full cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 text-left hover:text-accent"
                  >
                    <span className="flex items-center gap-3 font-mono text-sm text-main">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 12 12"
                        className={`size-3 shrink-0 ${expanded ? "rotate-90" : ""}`}
                      >
                        <path d="M4 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      {result.id}
                    </span>
                    <TrialsResult result={result} />
                  </button>
                ) : (
                  <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                    <span className="font-mono text-sm text-main">{result.id}</span>
                    <SingleResult passed={result.runs[0]} />
                  </div>
                )}
                {expanded && <Attempts result={result} id={panel} />}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-4 rounded-3xl bg-dark py-6 text-on-dark">
        <p className="label px-6 text-on-dark sm:px-8">What the terminal shows</p>
        <pre
          role="region"
          aria-label="Saved terminal output"
          tabIndex={0}
          className="mt-4 overflow-x-auto px-6 font-mono text-[0.8125rem] leading-6 focus-visible:outline-on-dark sm:px-8"
        >
          {outputs[version]}
        </pre>
      </div>
    </div>
  );
}
