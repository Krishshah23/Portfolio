import type { ReactNode } from "react";

/** Section opener: a small label, the section title and an optional line under it. */
export default function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <header className="mb-10 md:mb-12 max-w-3xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="display mt-2 text-[clamp(2.1rem,4.6vw,3.25rem)] leading-[1.05] text-balance">{title}</h2>
      {description && <p className="mt-4 text-[17px] leading-[1.6] text-text-secondary">{description}</p>}
    </header>
  );
}
