import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The only place results enter the site. Everything is read from the files in content/, which
 * demo.py wrote, or counted from them. Nothing is typed in by hand.
 */

export type Attempt = { answer: string; passed: boolean };

export type Case = {
  id: string;
  message: string;
  expected: string;
  /** One result per separate run, before the change. */
  runs: boolean[];
  /** Every attempt of the single run with trials, after the change. */
  attempts: Attempt[];
  passes: number;
  stable: boolean;
};

type SavedBefore = {
  cases: { id: string; input: string; expected: string; chance_right: number }[];
  runs: { run: number; score: number; cases: Record<string, boolean> }[];
};

type SavedAfter = {
  item_results: { case_id: string; trials: { output: string; scores: { value: boolean }[] }[] }[];
};

const read = (...parts: string[]) => readFileSync(join(process.cwd(), "content", ...parts), "utf8");

function load() {
  const before: SavedBefore = JSON.parse(read("before", "runs.json"));
  const after: SavedAfter = JSON.parse(read("after", "run.json"));

  const cases: Case[] = before.cases.map((saved) => {
    const item = after.item_results.find((result) => result.case_id === saved.id);
    if (!item) throw new Error(`content/after/run.json has no case ${saved.id}`);
    const attempts = item.trials.map((trial) => ({ answer: trial.output, passed: trial.scores[0].value }));
    const passes = attempts.filter((attempt) => attempt.passed).length;
    return {
      id: saved.id,
      message: saved.input,
      expected: saved.expected,
      runs: before.runs.map((run) => run.cases[saved.id]),
      attempts,
      passes,
      stable: passes === 0 || passes === attempts.length,
    };
  });

  const chance = new Map(before.cases.map((saved) => [saved.id, saved.chance_right]));
  const luckyStable = cases.find((c) => c.passes === c.attempts.length && chance.get(c.id)! < 1);

  return {
    cases,
    scores: before.runs.map((run) => run.score),
    trials: cases[0].attempts.length,
    flipped: cases.filter((c) => new Set(c.runs).size > 1).length,
    unreliable: cases.filter((c) => !c.stable).length,
    /** Passes in Run 1 that came from cases the trials show to be unreliable. */
    luckyPasses: cases.filter((c) => c.runs[0] && !c.stable).length,
    /** A case that looks stable although the fake agent is known to get it wrong sometimes. */
    falseComfort: luckyStable && { id: luckyStable.id, percent: Math.round(chance.get(luckyStable.id)! * 100) },
    /** "N passed, N skipped", from the last line of the saved test run. */
    tests: read("tests.txt").match(/\d+ passed(, \d+ skipped)?/)![0],
    /** Run 1's part of the saved terminal output, and the whole output with trials. */
    beforeOutput: read("before", "output.txt").split("\n\n")[0],
    afterOutput: read("after", "output.txt").trimEnd(),
  };
}

export const data = load();
