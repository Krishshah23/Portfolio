import Kitchen from "@/components/kitchen/Kitchen";
import "@/components/kitchen/kitchen.css";
import { structuredData } from "@/data/structuredData";

/** The homepage. Its title, description and share card are the site's defaults, in layout.tsx. */
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <Kitchen />
    </>
  );
}
