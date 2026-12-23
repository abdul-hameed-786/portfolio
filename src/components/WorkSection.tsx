import { ArrowUpRight, Github } from 'lucide-react';
import { PROFILE, PROJECTS, type ProjectItem } from '../data/projects';
import { PROJECT_MEDIA } from '../data/media';
import { getProjectLinks } from '../utils/portfolioLogic';
import { Reveal } from './motion/MotionPrimitives';
import { LeafnoteSummary } from './LeafnoteSummary';
import { MindHackFrame } from './MindHackFrame';

interface WorkSectionProps {
  onOpenProject: (project: ProjectItem) => void;
}

function ProjectImage({ project }: { project: ProjectItem }) {
  const media = PROJECT_MEDIA[project.id];
  if (!media) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-[#1E293B] bg-[#07090F]">
      <img
        src={media.src}
        alt={media.alt}
        width={media.width}
        height={media.height}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}

function ProjectActions({
  project,
  onOpenProject,
}: {
  project: ProjectItem;
  onOpenProject: (project: ProjectItem) => void;
}) {
  const { primaryRepoUrl, isProfileFallback } = getProjectLinks(
    project,
    PROFILE.githubUrl,
  );

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => onOpenProject(project)}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#38BDF8]/50 bg-[#38BDF8]/10 px-4 py-2 text-xs font-semibold text-[#38BDF8] transition-colors hover:bg-[#38BDF8] hover:text-[#07090F] cursor-pointer whitespace-nowrap shrink-0"
      >
        <span>Case Study</span>
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <a
        href={primaryRepoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#07090F] px-3.5 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#38BDF8]/40 hover:text-[#F1F5F9] whitespace-nowrap shrink-0"
      >
        <Github className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{isProfileFallback ? 'GitHub' : 'Repository'}</span>
      </a>
    </div>
  );
}

export function WorkSection({ onOpenProject }: WorkSectionProps) {
  const leafnote = PROJECTS.find((p) => p.id === 'leafnote');
  const mindHack = PROJECTS.find((p) => p.id === 'mind-hack');
  const featured = PROJECTS.filter((p) => p.tier === 'featured');
  const supporting = PROJECTS.filter((p) => p.tier === 'supporting');

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="border-b border-[#1E293B]/70 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs text-[#38BDF8] tabular-nums">[01] Selected Work</p>
          <h2
            id="work-heading"
            className="mt-2.5 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl"
          >
            Engineering projects & case studies
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            Grounded AI retrieval pipelines, interactive 3D multiplayer web builds, network diagnostics, and full-stack civic platforms.
          </p>
        </Reveal>

        <div className="mt-10 space-y-6">
          {/* Flagship 01: Leafnote */}
          {leafnote && (
            <Reveal index={0}>
              <article className="motion-card group rounded-2xl border border-[#1E293B] bg-[#0E1320] p-5 sm:p-7 hover:border-[#38BDF8]/35">
                <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-6">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[#94A3B8] tabular-nums">
                      <span className="text-[#38BDF8]">[{leafnote.index}]</span>
                      <span>{leafnote.badge}</span>
                      <span aria-hidden="true" className="text-[#1E293B]">·</span>
                      <span>{leafnote.category}</span>
                    </div>

                    <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#F1F5F9]">
                      {leafnote.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#6366F1]">
                      {leafnote.subtitle}
                    </p>

                    <div className="mt-4">
                      {leafnote.citationNotes ? (
                        <LeafnoteSummary
                          summary={leafnote.summary}
                          citationNotes={leafnote.citationNotes}
                        />
                      ) : (
                        <p className="text-sm leading-relaxed text-[#94A3B8]">
                          {leafnote.summary}
                        </p>
                      )}
                    </div>

                    <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#94A3B8]">
                      {leafnote.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1 w-1 rounded-full bg-[#38BDF8] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-5 font-mono text-[11px] leading-relaxed text-[#8294AC]">
                      {leafnote.stack.join(' · ')}
                    </p>

                    <ProjectActions project={leafnote} onOpenProject={onOpenProject} />
                  </div>

                  <div className="lg:col-span-6">
                    <ProjectImage project={leafnote} />
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          {/* Flagship 02: MIND HACK */}
          {mindHack && (
            <Reveal index={1}>
              <article className="motion-card group rounded-2xl border border-[#1E293B] bg-[#0E1320] p-5 sm:p-7 hover:border-[#38BDF8]/35">
                <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
                  <div className="order-2 lg:order-1 lg:col-span-6">
                    <MindHackFrame project={mindHack} />
                  </div>

                  <div className="order-1 lg:order-2 lg:col-span-6">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[#94A3B8] tabular-nums">
                      <span className="text-[#38BDF8]">[{mindHack.index}]</span>
                      <span>{mindHack.badge}</span>
                      <span aria-hidden="true" className="text-[#1E293B]">·</span>
                      <span>{mindHack.category}</span>
                    </div>

                    <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#F1F5F9]">
                      {mindHack.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#6366F1]">
                      {mindHack.subtitle}
                    </p>

                    <p className="mt-4 text-sm leading-relaxed text-[#94A3B8] sm:text-[15px]">
                      {mindHack.summary}
                    </p>

                    <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#94A3B8]">
                      {mindHack.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1 w-1 rounded-full bg-[#F59E0B] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-5 font-mono text-[11px] leading-relaxed text-[#8294AC]">
                      {mindHack.stack.join(' · ')}
                    </p>

                    <ProjectActions project={mindHack} onOpenProject={onOpenProject} />
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          {/* Featured 03 & 04: NetSage AI & CityClean */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {featured.map((project, idx) => (
              <Reveal key={project.id} index={idx} className="flex">
                <article className="motion-card group flex w-full flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#0E1320] p-5 sm:p-6 hover:border-[#38BDF8]/35">
                  <div>
                    <ProjectImage project={project} />

                    <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[#94A3B8] tabular-nums">
                      <span className="text-[#38BDF8]">[{project.index}]</span>
                      <span>{project.category}</span>
                    </div>

                    <h3 className="mt-2.5 text-xl font-bold tracking-tight text-[#F1F5F9]">
                      {project.title}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-[#6366F1]">
                      {project.subtitle}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                      {project.summary}
                    </p>

                    <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#94A3B8]">
                      {project.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1 w-1 rounded-full bg-[#6366F1] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="mt-5 border-t border-[#1E293B]/80 pt-4 font-mono text-[11px] leading-relaxed text-[#8294AC]">
                      {project.stack.join(' · ')}
                    </p>
                    <ProjectActions project={project} onOpenProject={onOpenProject} />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Supporting strip: Family Message Checker & Folio */}
          <div className="pt-2">
            <p className="mb-3 font-mono text-xs text-[#8294AC]">
              Additional Builds & Hackathon Work
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {supporting.map((project, idx) => (
                <Reveal key={project.id} index={idx} className="flex">
                  <article className="motion-card flex w-full flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0E1320]/80 p-5 hover:border-[#38BDF8]/35">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 font-mono text-xs text-[#94A3B8] tabular-nums">
                        <span className="text-[#38BDF8]">[{project.index}]</span>
                        <span>{project.category}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-bold tracking-tight text-[#F1F5F9]">
                        {project.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#F59E0B]">
                        {project.subtitle}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E293B]/70 pt-3.5">
                      <span className="font-mono text-[11px] text-[#8294AC]">
                        {project.stack.join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenProject(project)}
                        className="inline-flex min-h-[34px] items-center gap-1 text-xs font-semibold text-[#38BDF8] transition-colors hover:text-[#F1F5F9] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
