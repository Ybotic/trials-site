import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { data } from "@/lib/data";
import { HEADLINE } from "@/lib/headline";

export const alt = `${HEADLINE.join(" ")} ${data.scores.join(", ")} out of ${data.cases.length}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = readFileSync(join(process.cwd(), "assets", "Outfit-Bold.ttf"));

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
          fontFamily: "Outfit",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>
          <span>{HEADLINE.slice(0, -1).join(" ")}</span>
          <span>{HEADLINE.at(-1)}</span>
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
    { ...size, fonts: [{ name: "Outfit", data: font, weight: 700 }] },
  );
}
