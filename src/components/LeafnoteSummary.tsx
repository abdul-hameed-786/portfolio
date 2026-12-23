import { useState } from 'react';
import type { CitationNote } from '../data/projects';

interface LeafnoteSummaryProps {
  summary: string;
  citationNotes: CitationNote[];
}

export function LeafnoteSummary({ summary, citationNotes }: LeafnoteSummaryProps) {
  const [activeId, setActiveId] = useState<string>(citationNotes[0]?.id ?? 'S1');
  const activeNote =
    citationNotes.find((note) => note.id === activeId) ?? citationNotes[0];

  const handleActivate = (id: string) => {
    setActiveId(id);
  };

  return (
    <div>
      <p className="text-sm leading-relaxed text-[#94A3B8] sm:text-[15px]">
        {summary}
      </p>

      <div
        className="mt-3 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Inspect engineering citations"
      >
        <span className="font-mono text-[11px] text-[#8294AC]">Sources:</span>
        {citationNotes.map((note) => {
          const isSelected = activeNote?.id === note.id;
          return (
            <button
              key={note.id}
              type="button"
              onClick={() => handleActivate(note.id)}
              onMouseEnter={() => handleActivate(note.id)}
              onFocus={() => handleActivate(note.id)}
              aria-pressed={isSelected}
              aria-label={`Inspect citation ${note.id}: ${note.label}`}
              className={`inline-flex h-7 items-center rounded px-2 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                isSelected
                  ? 'border border-[#38BDF8]/70 bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'border border-[#1E293B] bg-[#07090F] text-[#94A3B8] hover:border-[#38BDF8]/50 hover:text-[#F1F5F9]'
              }`}
            >
              [{note.id}]
            </button>
          );
        })}
      </div>

      {activeNote && (
        <div
          role="region"
          aria-live="polite"
          aria-label={`Citation ${activeNote.id} engineering note`}
          className="mt-4 rounded-xl border border-[#1E293B] bg-[#07090F] px-4 py-3"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span className="font-mono font-semibold text-[#38BDF8]">
              [{activeNote.id}]
            </span>
            <span className="font-medium text-[#F1F5F9]">{activeNote.label}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
            {activeNote.detail}
          </p>
        </div>
      )}
    </div>
  );
}
