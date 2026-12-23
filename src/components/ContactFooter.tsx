import type { MouseEvent as ReactMouseEvent } from 'react';
import { Check, Copy, ExternalLink, FileText, Github, Mail, SlidersHorizontal } from 'lucide-react';
import { PROFILE } from '../data/projects';
import { Reveal, useMotionTemplate } from './motion/MotionPrimitives';

interface ContactFooterProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
  onOpenMotionTemplates: () => void;
  onResumeClick?: (event: ReactMouseEvent<HTMLAnchorElement>) => void;
}

export function ContactFooter({
  onCopyEmail,
  emailCopied,
  onOpenMotionTemplates,
  onResumeClick,
}: ContactFooterProps) {
  const { activeTemplate } = useMotionTemplate();

  return (
    <footer id="contact" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-2xl border border-[#1E293B] bg-[#0E1320] p-6 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs text-[#38BDF8] tabular-nums">[05] Contact</p>
                <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
                  Let’s build something reliable.
                </h2>
                <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                  {PROFILE.seeking}. Reach out directly for internship opportunities, engineering collaboration, or project discussions.
                </p>
              </div>

              <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onCopyEmail}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#38BDF8] px-5 py-2.5 text-sm font-semibold text-[#07090F] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {emailCopied ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{emailCopied ? 'Copied Email' : 'Copy Email'}</span>
                  </button>

                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1E293B] bg-[#07090F] px-4 py-2.5 text-sm font-medium text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8] whitespace-nowrap shrink-0"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Email</span>
                  </a>
                </div>

                <p className="font-mono text-xs text-[#94A3B8] break-all">
                  {PROFILE.email}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#94A3B8]">
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1.5 transition-colors hover:text-[#F1F5F9] whitespace-nowrap"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                  <span aria-hidden="true" className="text-[#1E293B]">·</span>
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1.5 transition-colors hover:text-[#F1F5F9] whitespace-nowrap"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <span aria-hidden="true" className="text-[#1E293B]">·</span>
                  <a
                    href={PROFILE.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onResumeClick}
                    className="inline-flex min-h-[34px] items-center gap-1.5 transition-colors hover:text-[#F1F5F9] whitespace-nowrap"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Résumé</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Minimal footer bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#1E293B]/60 pt-6 text-xs text-[#8294AC] sm:flex-row">
          <p>{PROFILE.name}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <button
              type="button"
              onClick={onOpenMotionTemplates}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#38BDF8] cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              <span>Motion Templates ({activeTemplate.name})</span>
            </button>
            <span aria-hidden="true" className="text-[#1E293B]">·</span>
            <p className="font-mono text-[11px] tabular-nums">Updated {PROFILE.lastUpdated}</p>
            <span aria-hidden="true" className="text-[#1E293B]">·</span>
            <p>{PROFILE.location}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
