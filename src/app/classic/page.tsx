import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import About from "@/components/About";
import Notes from "@/components/Notes";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { StatusProvider } from "@/components/StatusProvider";

const TITLE = "Krish Shah · Classic portfolio";
const DESCRIPTION =
  "Full-stack and applied ML projects: PathPilot AI, Sudoku Together, BrainBrew, Intervyuh and Crictalx. Product engineering intern at Scaffolded Edtech.";

// The earlier homepage, kept for anyone who wants the plain version. Search results point to the main page only.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/classic" },
  robots: { index: false, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/classic", siteName: "Krish Shah", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function Classic() {
  return (
    <StatusProvider>
      <Navbar />
      <main>
        <Hero />
        <Work />
        <About />
        <Notes />
        <Contact />
      </main>
      <Footer />
    </StatusProvider>
  );
}
