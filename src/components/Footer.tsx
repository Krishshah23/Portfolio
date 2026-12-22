import Link from "next/link";
import { liveSystems } from "@/data/projects";
import { channels } from "@/data/site";

export default function Footer() {
  return (
    <footer className="mt-8 border-t border-rule">
      <div className="max-w-6xl mx-auto px-5 md:px-8 pt-10 pb-12 grid grid-cols-2 md:grid-cols-12 gap-x-6 gap-y-10">
        <div className="col-span-2 md:col-span-6">
          <p className="display text-[22px]">Krish Shah</p>
          <p className="text-[15px] text-text-secondary mt-1.5 max-w-[42ch]">
            CS student and product engineer in Ahmedabad. Open to internships, and projects alongside them.
          </p>
          <p className="text-[14px] text-text-muted mt-6">
            © {new Date().getFullYear()} Krish Shah ·{" "}
            <a href="#" className="link hover:text-text">Back to top ↑</a>
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow mb-3">Live</p>
          <ul className="space-y-1.5 text-[15px]">
            {liveSystems.map((p) => (
              <li key={p.href}>
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-text">
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow mb-3">Elsewhere</p>
          <ul className="space-y-1.5 text-[15px]">
            {channels.map((c) => (
              <li key={c.label}>
                <a href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"
                  className="text-text-secondary hover:text-text">
                  {c.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/" className="text-text-secondary hover:text-text">Krish’s Kitchen</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
