import type { MouseEvent as ReactMouseEvent } from 'react';
import { ArrowDownRight, Check, Copy, ExternalLink, FileText, Github, SlidersHorizontal } from 'lucide-react';
import { PROFILE } from '../data/projects';
import { HeroStage3D } from './HeroStage3D';
import { Reveal, useMotionTemplate } from './motion/MotionPrimitives';

interface HeroProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
  onOpenMotionTemplates: () => void;
  onResumeClick?: (event: ReactMouseEvent<HTMLAnchorElement>) => void;
}

export function Hero({ onCopyEmail, emailCopied, onOpenMotionTemplates, onResumeClick }: HeroProps) {
  const { activeTemplate } = useMotionTemplate();

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative border-b border-[#1E293B]/70"
    >
      <div
        aria-hidden="true"
        className="optical-grid-bg pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_78%)]"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column: identity, pitch, CTAs */}
          <Reveal immediate index={0} className="flex flex-col justify-center lg:col-span-7">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs tracking-wide text-[#38BDF8] sm:text-[13px]">
              {PROFILE.role.split(' · ').map((part, idx, arr) => (
                <span key={part} className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span>{part}</span>
                  {idx < arr.length - 1 && (
                    <span aria-hidden="true" className="text-[#38BDF8]/45">·</span>
                  )}
                </span>
              ))}
            </p>

            <h1
              id="hero-heading"
              className="mt-4 text-[clamp(2.25rem,5vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-[#F1F5F9]"
            >
              {PROFILE.name}
            </h1>

            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              {PROFILE.objective} {PROFILE.seeking}.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#38BDF8] px-5 py-2.5 text-sm font-semibold text-[#07090F] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0"
              >
                <span>View Selected Work</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0E1320] px-5 py-2.5 text-sm font-medium text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8] whitespace-nowrap shrink-0"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            </div>

            {/* Secondary quiet text links */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#94A3B8]">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 transition-colors hover:text-[#F1F5F9] whitespace-nowrap"
              >
                <span>LinkedIn</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onResumeClick}
                className="inline-flex min-h-[36px] items-center gap-1.5 transition-colors hover:text-[#F1F5F9] whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Résumé</span>
              </a>

              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex min-h-[36px] items-center gap-1.5 transition-colors hover:text-[#38BDF8] cursor-pointer whitespace-nowrap"
              >
                {emailCopied ? (
                  <Check className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{emailCopied ? 'Email Copied' : 'Copy Email'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenMotionTemplates}
                className="inline-flex min-h-[36px] items-center gap-1.5 transition-colors hover:text-[#38BDF8] cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Motion: {activeTemplate.name}</span>
              </button>
            </div>

            {/* Compact academic baseline */}
            <p className="mt-8 border-t border-[#1E293B]/80 pt-5 font-mono text-xs text-[#8294AC] tabular-nums">
              B.Tech. IT, MVGRCE · Expected Apr 2028 · CGPA 8.24
            </p>
          </Reveal>

          {/* Right column: decoupled interactive 3D stage */}
          <Reveal immediate index={1} className="flex lg:col-span-5">
            <HeroStage3D className="w-full" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
