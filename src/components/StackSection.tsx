import { PROFILE, SKILL_GROUPS } from '../data/projects';
import { Reveal } from './motion/MotionPrimitives';

export function StackSection() {
  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="border-b border-[#1E293B]/70 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs text-[#38BDF8] tabular-nums">[02] Technical Stack</p>
          <h2
            id="stack-heading"
            className="mt-2.5 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl"
          >
            Capabilities & tools
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            Grouped by architectural layer across languages, interfaces, APIs, vector retrieval, and core computer science fundamentals.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SKILL_GROUPS.map((group, idx) => {
            const isFundamentals = group.group.toLowerCase().includes('cs fundamentals');
            return (
              <Reveal key={group.group} index={idx} className="flex">
                <div className="motion-card flex w-full flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0E1320] p-5 hover:border-[#38BDF8]/35">
                  <div>
                    <p className="font-mono text-xs text-[#8294AC] tabular-nums">
                      [0{idx + 1}]
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-[#F1F5F9]">
                      {group.group}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-[#94A3B8]">
                      {group.items.join(' · ')}
                    </p>
                  </div>

                  {isFundamentals && (
                    <p className="mt-4 border-t border-[#1E293B]/80 pt-3 font-mono text-[11px] text-[#8294AC]">
                      Spoken: {PROFILE.spokenLanguages.join(' · ')}
                    </p>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
