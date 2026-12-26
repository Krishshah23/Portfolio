import type { Metadata } from "next";
import { Figtree, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

// Headings: a book serif with an optical-size axis, so large titles use the finer display cut.
const heading = Source_Serif_4({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-heading",
  display: "swap",
});

// Body text
const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

// Only for domains and timings in the classic page's live projects panel
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = "https://www.kreesh.me";
const TITLE = "Krish Shah · CS Student & Product Engineer";
const SHORT_DESC =
  "A portfolio served as a restaurant menu. Every dish is a live app: PathPilot AI, Sudoku Together, BrainBrew, Intervyuh, Crictalx and more.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description:
    "Krish Shah is a CS student in Ahmedabad and a product engineering intern at Scaffolded Edtech. The portfolio is a restaurant menu where every dish is a live app: PathPilot AI, Sudoku Together, BrainBrew, Intervyuh, Crictalx and more.",
  keywords: [
    "Krish Shah",
    "computer science student",
    "full stack developer",
    "product engineering",
    "machine learning",
    "web developer",
  ],
  alternates: {
    canonical: "/",
  },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  // Google Search Console: the site stops being verified if this is removed.
  verification: { google: "X1v45YT0CBkXbxTnf-uHciGYYZjvZcD7RbZ6cY9k53A" },
  openGraph: {
    title: TITLE,
    description: SHORT_DESC,
    url: SITE_URL,
    siteName: "Krish Shah",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SHORT_DESC,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${heading.variable} ${figtree.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('portfolio-theme');if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();",
          }}
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

