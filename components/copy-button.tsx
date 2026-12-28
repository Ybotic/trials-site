"use client";

import { useState } from "react";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Select the text to copy it");
    }
    setTimeout(() => setStatus(""), 2500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="min-h-11 shrink-0 cursor-pointer rounded-full bg-on-dark px-5 py-2 font-medium text-[#111827] hover:bg-warm focus-visible:outline-on-dark"
    >
      <span aria-live="polite">{status || "Copy"}</span>
    </button>
  );
}
