import type { Metadata } from "next";
import { IBM_Plex_Mono, Outfit } from "next/font/google";
import { HEADLINE } from "@/lib/headline";
import "./globals.css";

const sans = Outfit({ variable: "--font-outfit", subsets: ["latin"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "600"] });

const title = HEADLINE.join(" ");
const description =
  "A trials option for TraceRoot's Python SDK. It runs every test case several times and shows which results you can't trust. By Yuvraj Mehta.";
// Vercel sets this at build time. Social previews need an absolute image URL.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image" },
};

// Runs before the first paint, so a saved theme doesn't flash.
const SAVED_THEME = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SAVED_THEME }} />
      </head>
      <body className="font-sans text-base leading-normal">{children}</body>
    </html>
  );
}
