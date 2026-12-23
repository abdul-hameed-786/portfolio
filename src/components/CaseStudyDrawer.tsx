import { useRef, useState } from 'react';
import { ArrowRight, Check, ExternalLink, Github, Link2, X } from 'lucide-react';
import { PROFILE, type ProjectItem } from '../data/projects';
import { PROJECT_MEDIA } from '../data/media';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { getProjectLinks } from '../utils/portfolioLogic';

interface CaseStudyDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  onCopyLink?: (project: ProjectItem) => void;
}

export function CaseStudyDrawer({ project, onClose, onCopyLink }: CaseStudyDrawerProps) {
  const [linkCopied, setLinkCopied] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useFocusTrap<HTMLDivElement>({
    isOpen: Boolean(project),
    onClose,
    initialFocusRef: closeButtonRef,
  });

  if (!project) return null;

  const media = PROJECT_MEDIA[project.id];
  const { primaryRepoUrl, isProfileFallback, liveDemoUrl } = getProjectLinks(
    project,
    PROFILE.githubUrl,
  );

  // Adapt columns dynamically so 3-step flows fill 3 columns cleanly instead of leaving an empty 4th slot
  const flowGridClass =
    project.architectureFlow.length === 3
      ? 'sm:grid-cols-3'
      : 'sm:grid-cols-2';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#07090F]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-[#1E293B] bg-[#0E1320] shadow-2xl"
      >
        {/* Drawer header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#1E293B] px-5 py-5 sm:px-7">
          <div className="min-w-0">
            <p className="font-mono text-xs text-[#38BDF8] tabular-nums">
              [{project.index}] · {project.category}
              {project.badge ? ` · ${project.badge}` : ''}
            </p>
            <h2
              id="case-study-title"
              className="mt-1.5 text-2xl font-bold tracking-tight text-[#F1F5F9]"
            >
              {project.title}
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">{project.subtitle}</p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B] bg-[#07090F] text-[#94A3B8] transition-colors hover:border-[#38BDF8]/50 hover:text-[#F1F5F9] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {project.demoVideoUrl ? (
            <div className="mb-7 overflow-hidden rounded-xl border border-[#1E293B] bg-[#07090F]">
              <video
                src={project.demoVideoUrl}
                poster={media?.src}
                controls
                playsInline
                preload="metadata"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          ) : (
            media && (
              <div className="mb-7 overflow-hidden rounded-xl border border-[#1E293B] bg-[#07090F]">
                <img
                  src={media.src}
                  alt={media.alt}
                  width={media.width}
                  height={media.height}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )
          )}

          {/* Problem */}
          <section aria-labelledby="cs-problem-heading" className="mb-8">
            <h3
              id="cs-problem-heading"
              className="font-mono text-xs font-medium text-[#38BDF8]"
            >
              Problem
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F1F5F9]/90 sm:text-[15px]">
              {project.problem}
            </p>
          </section>

          {/* Verified technical scope / specs */}
          {project.specs && project.specs.length > 0 && (
            <section aria-labelledby="cs-specs-heading" className="mb-8">
              <h3
                id="cs-specs-heading"
                className="font-mono text-xs font-medium text-[#38BDF8]"
              >
                Technical Scope
              </h3>
              <dl className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {project.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-lg border border-[#1E293B] bg-[#07090F] px-3.5 py-2.5"
                  >
                    <dt className="font-mono text-[11px] text-[#8294AC]">{spec.label}</dt>
                    <dd className="mt-0.5 text-xs font-medium text-[#F1F5F9]">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Optional extra media gallery */}
          {project.gallery && project.gallery.length > 0 && (
            <section aria-labelledby="cs-gallery-heading" className="mb-8">
              <h3
                id="cs-gallery-heading"
                className="font-mono text-xs font-medium text-[#38BDF8]"
              >
                Media Gallery
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.gallery.map((item) => (
                  <figure
                    key={item.src}
                    className="overflow-hidden rounded-xl border border-[#1E293B] bg-[#07090F]"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    {item.caption && (
                      <figcaption className="px-3 py-2 text-[11px] text-[#94A3B8]">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Architecture Flow (dynamic balanced CSS grid) */}
          <section aria-labelledby="cs-arch-heading" className="mb-8">
            <h3
              id="cs-arch-heading"
              className="font-mono text-xs font-medium text-[#38BDF8]"
            >
              Architecture Flow
            </h3>
            <ol className={`mt-3 grid grid-cols-1 gap-3 ${flowGridClass}`}>
              {project.architectureFlow.map((node, idx) => (
                <li
                  key={node.stage}
                  className="relative flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#07090F] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[#6366F1] tabular-nums">
                        [0{idx + 1}] {node.stage}
                      </span>
                      {idx < project.architectureFlow.length - 1 && (
                        <ArrowRight
                          className="h-3.5 w-3.5 text-[#8294AC]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      {node.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Key Decisions */}
          <section aria-labelledby="cs-decisions-heading" className="mb-8">
            <h3
              id="cs-decisions-heading"
              className="font-mono text-xs font-medium text-[#38BDF8]"
            >
              Key Decisions
            </h3>
            <ul className="mt-3 space-y-2.5">
              {project.keyDecisions.map((decision, idx) => (
                <li
                  key={decision}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#94A3B8]"
                >
                  <span className="mt-0.5 font-mono text-xs text-[#F59E0B] tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{decision}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Stack */}
          <section aria-labelledby="cs-stack-heading">
            <h3
              id="cs-stack-heading"
              className="font-mono text-xs font-medium text-[#38BDF8]"
            >
              Stack
            </h3>
            <p className="mt-2.5 font-mono text-xs leading-relaxed text-[#F1F5F9]">
              {project.stack.join(' · ')}
            </p>
          </section>
        </div>

        {/* Footer links */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E293B] bg-[#07090F]/80 px-5 py-4 sm:px-7">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={primaryRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0E1320] px-4 py-2 text-xs font-medium text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isProfileFallback ? 'Browse GitHub Profile' : 'View Repository'}</span>
            </a>

            {liveDemoUrl && (
              <a
                href={liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-semibold text-[#07090F] transition-transform duration-150 hover:-translate-y-0.5"
              >
                <span>Live Demo</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            {onCopyLink && (
              <button
                type="button"
                onClick={() => {
                  onCopyLink(project);
                  setLinkCopied(true);
                  window.setTimeout(() => setLinkCopied(false), 2000);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0E1320] px-3.5 py-2 text-xs font-medium text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8] cursor-pointer"
              >
                {linkCopied ? (
                  <Check className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{linkCopied ? 'Link Copied' : 'Copy Link'}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg px-3 text-xs font-medium text-[#94A3B8] transition-colors hover:text-[#F1F5F9] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
