import { certifications, education, experience, journey, principles, stack } from "@/data/site";
import SectionHeader from "./ui/SectionHeader";

// Colour for each "How I build" principle, in order.
const principleTones = ["tone-sage", "tone-sky", "tone-sand", "tone-lav"];

export default function About() {
  return (
    <section id="experience" className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <SectionHeader
          eyebrow="Experience"
          title="From client work to my own products"
          description="Freelancing taught me to deliver on someone else's deadline. My own projects taught me what happens after launch. Now I'm learning how a product team decides what to build."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
          {/* Work history */}
          <div className="card lg:col-span-7 p-6 sm:p-8 md:p-9">
            <h3 className="display text-[24px]">Work</h3>
            <ol className="mt-5">
              {experience.map((role) => (
                <li key={role.title} className="pt-7 first:pt-0 mt-7 first:mt-0 border-t first:border-t-0 border-rule">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="eyebrow">{role.period}</p>
                    {role.current && (
                      <span className="tone tone-sage rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold">Now</span>
                    )}
                  </div>
                  <h4 className="display mt-2 text-[24px] md:text-[27px] leading-[1.15]">{role.title}</h4>
                  <p className="text-[15px] text-text-secondary mt-1">{role.org}</p>
                  <ul className="mt-5 space-y-3">
                    {role.points.map((p) => (
                      <li key={p} className="flex gap-3 text-[16px] leading-[1.6] text-text-secondary">
                        <span className="dot bg-text-muted mt-[9px]" aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                  {role.stats && (
                    <dl className="mt-6 flex gap-10">
                      {role.stats.map((s) => (
                        <div key={s.label} className="flex flex-col-reverse justify-end">
                          <dt className="text-[14px] text-text-muted">{s.label}</dt>
                          <dd className="display text-[30px] leading-[1.1] tabular-nums">{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </li>
              ))}
            </ol>
          </div>

          {/* Education and certifications */}
          <div className="card lg:col-span-5 p-6 sm:p-8 md:p-9">
            <p className="eyebrow">Education · {education.period}</p>
            <h3 className="display mt-2 text-[24px] md:text-[26px] leading-[1.15]">{education.degree}</h3>
            <p className="text-[15px] text-text-secondary mt-1">
              {education.school}, {education.place}
            </p>
            <p className="eyebrow mt-8">Certifications</p>
            <ul className="mt-3 space-y-3">
              {certifications.map((c) => (
                <li key={c.name}>
                  <div className="text-[15.5px] font-medium text-text leading-snug">{c.name}</div>
                  <div className="text-[14px] text-text-muted">{c.issuer}</div>
                </li>
              ))}
            </ul>
          </div>

          {/* Stack */}
          <div id="stack" className="card lg:col-span-7 p-6 sm:p-8 md:p-9">
            <h3 className="display text-[24px]">Stack</h3>
            <dl className="mt-5 space-y-4">
              {Object.entries(stack).map(([cat, items]) => (
                <div key={cat} className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-x-4 gap-y-2">
                  <dt className="text-[14.5px] font-medium text-text-muted sm:pt-1">{cat}</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {items.map((t) => (
                      <span key={t} className="chip">{t}</span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Timeline */}
          <div className="card lg:col-span-5 p-6 sm:p-8 md:p-9">
            <h3 className="display text-[24px]">Timeline</h3>
            <ol className="mt-5 space-y-4">
              {journey.map((j) => (
                <li key={j.title} className="grid grid-cols-[76px_1fr] gap-x-4">
                  <span className="text-[14px] text-text-muted pt-[2px]">{j.date}</span>
                  <div>
                    <div className="text-[16px] font-semibold text-text leading-snug">{j.title}</div>
                    <div className="text-[14.5px] text-text-secondary leading-snug mt-0.5">{j.detail}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* How I build */}
        <h3 className="display text-[26px] md:text-[30px] mt-16 md:mt-20">How I build</h3>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {principles.map((p, i) => (
            <div key={p.title} className={`tone ${principleTones[i % principleTones.length]} elevated rounded-[24px] p-6`}>
              <h4 className="display text-[20px] leading-[1.2]">{p.title}</h4>
              <p className="text-[15px] leading-[1.6] tone-soft mt-2">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
