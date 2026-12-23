import { useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Layers, Monitor } from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import { PROJECT_MEDIA } from '../data/media';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { computeTilt } from '../utils/portfolioLogic';

interface MindHackFrameProps {
  project: ProjectItem;
}

export function MindHackFrame({ project }: MindHackFrameProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<'gameplay' | 'architecture'>('gameplay');
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const media = PROJECT_MEDIA[project.id];

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const xRatio = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const yRatio = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt(computeTilt(xRatio, yRatio, 6));
  };

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const activeContent = project.previewModes?.[mode];

  return (
    <div className="flex flex-col gap-3">
      {/* Mode toggle control */}
      <div
        role="tablist"
        aria-label="MIND HACK preview mode"
        className="inline-flex w-fit items-center gap-1 rounded-lg border border-[#1E293B] bg-[#07090F] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'gameplay'}
          onClick={() => setMode('gameplay')}
          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mode === 'gameplay'
              ? 'bg-[#131A2B] text-[#38BDF8]'
              : 'text-[#94A3B8] hover:text-[#F1F5F9]'
          }`}
        >
          <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Gameplay Preview</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'architecture'}
          onClick={() => setMode('architecture')}
          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mode === 'architecture'
              ? 'bg-[#131A2B] text-[#38BDF8]'
              : 'text-[#94A3B8] hover:text-[#F1F5F9]'
          }`}
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Architecture</span>
        </button>
      </div>

      {/* Tilt-responsive device frame */}
      <div
        className="stage-perspective"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div
          className="overflow-hidden rounded-xl border border-[#1E293B] bg-[#07090F] transition-transform duration-200 ease-out will-change-transform"
          style={{
            transform: prefersReducedMotion
              ? 'none'
              : `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          }}
        >
          {/* Minimal device bezel bar */}
          <div className="flex items-center justify-between border-b border-[#1E293B] bg-[#0B0F19] px-3.5 py-2">
            <span className="font-mono text-[11px] text-[#94A3B8]">
              {activeContent?.title ?? 'Preview'}
            </span>
            <span className="font-mono text-[11px] text-[#8294AC]">
              {mode === 'gameplay' ? '6 Sectors · WebSocket Duels' : 'PWA · Capacitor · TWA'}
            </span>
          </div>

          {mode === 'gameplay' ? (
            <div className="relative">
              {media ? (
                <img
                  src={media.src}
                  alt={media.alt}
                  width={media.width}
                  height={media.height}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] items-center justify-center bg-[#0B0F19] text-xs text-[#8294AC]">
                  Optical Chamber Preview
                </div>
              )}
              <div className="border-t border-[#1E293B] bg-[#07090F] px-4 py-3">
                <ul className="space-y-1.5 text-xs text-[#94A3B8]">
                  {activeContent?.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 rounded-full bg-[#38BDF8] shrink-0" aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[260px] flex-col justify-between p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {project.architectureFlow.map((node, idx) => (
                  <div
                    key={node.stage}
                    className="rounded-lg border border-[#1E293B] bg-[#0E1320] p-3"
                  >
                    <p className="font-mono text-[11px] text-[#6366F1] tabular-nums">
                      [0{idx + 1}] {node.stage}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                      {node.detail}
                    </p>
                  </div>
                ))}
              </div>

              <ul className="mt-4 space-y-1.5 border-t border-[#1E293B]/80 pt-3 text-xs text-[#94A3B8]">
                {activeContent?.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-[#F59E0B] shrink-0" aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
