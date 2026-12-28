import type { Metadata } from "next";
import { IBM_Plex_Mono, Outfit } from "next/font/google";
import { HEADLINE } from "@/lib/headline";
import { SITE_URL } from "@/lib/links";
import "./globals.css";

const sans = Outfit({ variable: "--font-outfit", subsets: ["latin"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "600"] });

const title = HEADLINE.join(" ");
const description =
  "A trials option for TraceRoot's Python and TypeScript SDKs. It runs every test case several times and shows which results you can't trust. By Yuvraj Mehta.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: SITE_URL },
  title,
  description,
  openGraph: { title, description, url: SITE_URL, type: "website" },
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
