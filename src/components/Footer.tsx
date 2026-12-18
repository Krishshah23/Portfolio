import { liveSystems } from "@/data/projects";
import { channels } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-border mt-8">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 flex flex-col md:flex-row md:items-start md:justify-between gap-8">
        <div>
          <p className="text-[15px] font-semibold text-text">Krish Shah</p>
          <p className="text-[13px] text-text-muted mt-1">Built with Next.js, Tailwind CSS and Framer Motion.</p>
          <p className="text-[12px] text-text-muted mt-4">
            © {new Date().getFullYear()} Krish Shah ·{" "}
            <a href="#" className="hover:text-accent transition-colors">Back to top ↑</a>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-[13px]">
          <div>
            <p className="eyebrow mb-3">Live</p>
            <ul className="space-y-1.5">
              {liveSystems.map((p) => (
                <li key={p.href}>
                  <a href={p.href} target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-accent transition-colors">
                    {p.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-3">Elsewhere</p>
            <ul className="space-y-1.5">
              {channels.map((c) => (
                <li key={c.label}>
                  <a href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"
                    className="text-text-secondary hover:text-accent transition-colors">
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
