import { ImageResponse } from "next/og";
import { data } from "@/lib/data";

export const alt = `Same agent. Same tests. Different scores: ${data.scores.join(", ")} out of ${data.cases.length}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#e9ebf0",
          color: "#111827",
          padding: 48,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>
          <span>Same agent. Same tests.</span>
          <span>Different scores.</span>
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          {data.scores.map((score, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                background: "#ffffff",
                borderRadius: 24,
                padding: "20px 28px",
              }}
            >
              <span style={{ fontSize: 26, color: "#4b5563" }}>Run {index + 1}</span>
              <div style={{ display: "flex", alignItems: "baseline" }}>
                <span style={{ fontSize: 140, fontWeight: 700, lineHeight: 1.1 }}>{score}</span>
                <span style={{ fontSize: 40, color: "#4b5563" }}>/{data.cases.length}</span>
              </div>
            </div>
          ))}
        </div>
        <span style={{ fontSize: 30, color: "#4338ca" }}>
          trials={data.trials} shows which results you can&rsquo;t trust
        </span>
      </div>
    ),
    size,
  );
}
