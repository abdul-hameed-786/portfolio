import { TIMELINE } from '../data/projects';
import { Reveal } from './motion/MotionPrimitives';

export function TimelineSection() {
  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="border-b border-[#1E293B]/70 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs text-[#38BDF8] tabular-nums">[04] Timeline</p>
          <h2
            id="timeline-heading"
            className="mt-2.5 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl"
          >
            Milestones & leadership
          </h2>
        </Reveal>

        <ol className="mt-10 relative space-y-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[#1E293B]">
          {TIMELINE.map((item, idx) => (
            <li key={item.title} className="relative pl-8">
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border border-[#38BDF8]/60 bg-[#07090F] flex items-center justify-center"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
              </span>

              <Reveal index={idx}>
                <div className="motion-card rounded-xl border border-[#1E293B] bg-[#0E1320] p-5 hover:border-[#38BDF8]/35">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#F1F5F9]">
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-[#F59E0B] tabular-nums whitespace-nowrap shrink-0">
                      {item.date}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#94A3B8]">
                    {item.organization}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
