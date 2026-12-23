import { CERTIFICATIONS, EDUCATION } from '../data/projects';
import { Reveal } from './motion/MotionPrimitives';

export function CredentialsSection() {
  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="border-b border-[#1E293B]/70 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs text-[#38BDF8] tabular-nums">[03] Credentials</p>
          <h2
            id="credentials-heading"
            className="mt-2.5 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl"
          >
            Education & certifications
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Education */}
          <Reveal index={0} className="lg:col-span-5">
            <h3 className="font-mono text-xs font-medium text-[#8294AC]">
              Education
            </h3>
            <div className="mt-4 space-y-4">
              {EDUCATION.map((edu) => (
                <article
                  key={edu.degree}
                  className="motion-card rounded-xl border border-[#1E293B] bg-[#0E1320] p-5 hover:border-[#38BDF8]/35"
                >
                  <p className="font-mono text-xs text-[#38BDF8] tabular-nums">
                    {edu.period}
                  </p>
                  <h4 className="mt-1.5 text-base font-semibold text-[#F1F5F9]">
                    {edu.degree}
                  </h4>
                  <p className="mt-1 text-sm text-[#94A3B8]">{edu.institution}</p>
                  <p className="mt-2 text-xs text-[#8294AC] tabular-nums">
                    {edu.location}
                    {edu.detail ? ` · ${edu.detail}` : ''}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>

          {/* Right column: 6 Verified Certifications */}
          <Reveal index={1} className="lg:col-span-7">
            <h3 className="font-mono text-xs font-medium text-[#8294AC]">
              Certifications ({CERTIFICATIONS.length})
            </h3>
            <ul className="mt-4 divide-y divide-[#1E293B] rounded-xl border border-[#1E293B] bg-[#0E1320]">
              {CERTIFICATIONS.map((cert, idx) => (
                <li
                  key={`${cert.issuer}-${cert.title}`}
                  className="flex flex-col justify-between gap-1.5 px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F1F5F9]">
                      <span className="mr-2 font-mono text-xs font-normal text-[#6366F1] tabular-nums">
                        [0{idx + 1}]
                      </span>
                      {cert.title}
                    </p>
                    <p className="mt-0.5 pl-9 text-xs text-[#94A3B8]">{cert.issuer}</p>
                  </div>
                  <span className="pl-9 font-mono text-xs text-[#8294AC] tabular-nums whitespace-nowrap shrink-0 sm:pl-0">
                    {cert.date}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
