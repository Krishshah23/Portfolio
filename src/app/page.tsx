import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import About from "@/components/About";
import Notes from "@/components/Notes";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { StatusProvider } from "@/components/StatusProvider";

export default function Home() {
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
