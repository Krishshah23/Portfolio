import { notes } from "@/data/site";
import SectionHeader from "./ui/SectionHeader";

export default function Notes() {
  return (
    <section id="notes" className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <SectionHeader
          eyebrow="Notes"
          title="What real users taught me"
          description="Mostly from Crictalx, where I could watch the same people play week after week. Engineering lessons live on each project."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {notes.map((n) => (
            <article key={n.title} className="card !rounded-[24px] p-6 md:p-7 flex flex-col">
              <span className="chip self-start">{n.tag.charAt(0).toUpperCase() + n.tag.slice(1)}</span>
              <h3 className="display mt-4 text-[22px] leading-[1.2]">{n.title}</h3>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-text-secondary">{n.body}</p>
              <p className="mt-auto pt-5 text-[13.5px] text-text-muted">{n.source}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
