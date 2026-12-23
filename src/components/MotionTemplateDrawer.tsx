import { useEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCw, X } from 'lucide-react';
import {
  MOTION_TEMPLATES,
  formatMotionCssSnippet,
  type MotionTemplateId,
} from '../utils/motionTemplates';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useMotionTemplate } from './motion/MotionPrimitives';

interface MotionTemplateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function MotionTemplateDrawer({
  isOpen,
  onClose,
  onNotify,
}: MotionTemplateDrawerProps) {
  const {
    selectedTemplateId,
    activeTemplate,
    prefersReducedMotion,
    setTemplateId,
    replayMotion,
  } = useMotionTemplate();

  const [demoVisible, setDemoVisible] = useState(true);
  const [copiedCss, setCopiedCss] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useFocusTrap<HTMLDivElement>({
    isOpen,
    onClose,
    initialFocusRef: closeButtonRef,
  });

  const triggerDemoReplay = () => {
    setDemoVisible(false);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => setDemoVisible(true), 45);
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    triggerDemoReplay();
  }, [isOpen, activeTemplate.id]);

  if (!isOpen) return null;

  const snippet = formatMotionCssSnippet(activeTemplate);

  const handleSelect = (id: MotionTemplateId) => {
    setTemplateId(id);
    setCopiedCss(false);
  };

  const handleCopyCss = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(snippet);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const area = document.createElement('textarea');
        area.value = snippet;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand('copy');
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }

    setCopiedCss(true);
    onNotify(ok ? `Copied ${activeTemplate.name} CSS tokens` : 'Select snippet to copy');
    window.setTimeout(() => setCopiedCss(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#07090F]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="motion-drawer-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-[#1E293B] bg-[#0E1320] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#1E293B] px-5 py-5 sm:px-6">
          <div>
            <p className="font-mono text-xs text-[#38BDF8]">Motion System</p>
            <h2
              id="motion-drawer-title"
              className="mt-1 text-xl font-bold tracking-tight text-[#F1F5F9]"
            >
              Motion Templates
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Switch live entrance curves across the entire portfolio or copy the CSS tokens for reuse.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close motion templates panel"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B] bg-[#07090F] text-[#94A3B8] transition-colors hover:border-[#38BDF8]/50 hover:text-[#F1F5F9] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-6">
          {prefersReducedMotion && (
            <p className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3.5 py-2.5 text-xs text-[#F1F5F9]">
              Your system prefers reduced motion, so live animations are held in the Still preset automatically.
            </p>
          )}

          {/* Template selector list */}
          <div role="radiogroup" aria-label="Select motion template" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {MOTION_TEMPLATES.map((template) => {
              const isSelected = selectedTemplateId === template.id;
              const isOverriddenByOs = prefersReducedMotion && template.id !== 'still';
              return (
                <button
                  key={template.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelect(template.id)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#38BDF8]/70 bg-[#38BDF8]/[0.08]'
                      : 'border-[#1E293B] bg-[#07090F] hover:border-[#38BDF8]/40'
                  } ${isOverriddenByOs ? 'opacity-75' : ''}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F1F5F9]">
                        {template.name}
                      </span>
                      {isSelected && (
                        <Check className="h-4 w-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-[#38BDF8]">
                      {isOverriddenByOs ? 'Paused by OS reduced motion' : template.tagline}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      {template.description}
                    </p>
                  </div>

                  <p className="mt-3 border-t border-[#1E293B]/70 pt-2 font-mono text-[11px] tabular-nums text-[#8294AC]">
                    {template.durationMs}ms · +{template.staggerMs}ms stagger
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive preview stage */}
          <section aria-labelledby="motion-preview-heading" className="rounded-xl border border-[#1E293B] bg-[#07090F] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 id="motion-preview-heading" className="font-mono text-xs text-[#F1F5F9]">
                  Live Preview · {activeTemplate.name}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-[#8294AC] tabular-nums">
                  {activeTemplate.easing}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerDemoReplay();
                    replayMotion();
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#1E293B] bg-[#0E1320] px-3 text-xs font-medium text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8] cursor-pointer whitespace-nowrap"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {['[01] Ingest', '[02] Embed', '[03] Ground'].map((label, idx) => (
                <div
                  key={label}
                  data-visible={demoVisible ? 'true' : 'false'}
                  className="motion-reveal rounded-lg border border-[#1E293B] bg-[#0E1320] px-3 py-4"
                  style={{
                    transitionDelay: demoVisible ? `${idx * activeTemplate.staggerMs}ms` : '0ms',
                  }}
                >
                  <span className="font-mono text-[11px] text-[#38BDF8]">{label.slice(0, 4)}</span>
                  <p className="mt-1 text-xs font-medium text-[#F1F5F9]">{label.slice(5)}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Copyable CSS token snippet */}
          <section aria-labelledby="motion-tokens-heading">
            <div className="flex items-center justify-between gap-3">
              <h3 id="motion-tokens-heading" className="font-mono text-xs text-[#94A3B8]">
                Reusable CSS Tokens
              </h3>
              <button
                type="button"
                onClick={handleCopyCss}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#1E293B] bg-[#07090F] px-3 text-xs font-medium text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8] cursor-pointer whitespace-nowrap"
              >
                {copiedCss ? (
                  <Check className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedCss ? 'Copied' : 'Copy CSS'}</span>
              </button>
            </div>
            <pre className="mt-2.5 overflow-x-auto rounded-xl border border-[#1E293B] bg-[#07090F] p-4 font-mono text-[11px] leading-relaxed text-[#94A3B8]">
              <code>{snippet}</code>
            </pre>
          </section>
        </div>
      </div>
    </div>
  );
}
