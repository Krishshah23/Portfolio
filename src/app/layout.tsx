import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

// Headings: variable weight plus optical size, so large titles get tighter, display-cut letterforms.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

// Body text
const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

const SITE_URL = "https://www.kreesh.me";
const TITLE = "Krish Shah · CS Student & Full-Stack Developer";
const SHORT_DESC =
  "Full-stack and applied ML projects: PathPilot AI, Sudoku Together, BrainBrew, Intervyuh and Crictalx. Product engineering intern at Scaffolded Edtech.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description:
    "B.Tech Computer Science student focused on full-stack development and applied machine learning. Built PathPilot AI, Sudoku Together, BrainBrew, Intervyuh and Crictalx, and delivered 30+ freelance projects. Currently a product engineering intern at Scaffolded Edtech.",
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
    <html lang="en" className={`${bricolage.variable} ${figtree.variable}`} suppressHydrationWarning>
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

