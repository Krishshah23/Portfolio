import type { ReactNode } from "react";
import SR from "./ScrollReveal";

/** Shared section heading: numbered eyebrow, title, and an optional line beside it. */
export default function SectionHeader({
  index,
  eyebrow,
  title,
  description,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <SR>
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 md:gap-10 mb-8 md:mb-10">
        <div>
          <span className="eyebrow inline-flex items-center gap-2">
            <span className="font-mono text-accent">{index}</span>
            <span className="h-px w-6 bg-border-hover" aria-hidden />
            {eyebrow}
          </span>
          <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] font-bold tracking-[-0.035em] text-text leading-[1.1] mt-3 text-balance">
            {title}
          </h2>
        </div>
        {description && (
          <p className="text-[14px] text-text-secondary leading-[1.65] max-w-sm md:text-right md:pb-1">{description}</p>
        )}
      </div>
    </SR>
  );
}
