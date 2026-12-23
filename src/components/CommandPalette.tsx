import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Copy, ExternalLink, FileText, Search, X } from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/projects';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { filterPaletteCommands, type PaletteCommand } from '../utils/portfolioLogic';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenProject: (projectId: string) => void;
  onCopyEmail: () => void;
  onOpenMotionTemplates: () => void;
  onOpenResume?: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onOpenProject,
  onCopyEmail,
  onOpenMotionTemplates,
  onOpenResume,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useFocusTrap<HTMLDivElement>({
    isOpen,
    onClose,
    initialFocusRef: inputRef,
  });

  const commands = useMemo<PaletteCommand[]>(() => {
    const navItems: PaletteCommand[] = [
      {
        id: 'nav-work',
        label: 'Selected Work',
        subtitle: 'Jump to flagship and featured engineering builds',
        group: 'Navigation',
        keywords: ['projects', 'portfolio', 'builds', 'showcase'],
      },
      {
        id: 'nav-stack',
        label: 'Technical Stack',
        subtitle: 'Languages, frameworks, databases, and AI retrieval',
        group: 'Navigation',
        keywords: ['skills', 'capabilities', 'tools'],
      },
      {
        id: 'nav-credentials',
        label: 'Credentials & Education',
        subtitle: 'MVGRCE B.Tech. IT and 6 certifications',
        group: 'Navigation',
        keywords: ['education', 'certifications', 'college', 'cgpa'],
      },
      {
        id: 'nav-timeline',
        label: 'Timeline',
        subtitle: 'Education milestones, independent builds, and hackathon',
        group: 'Navigation',
        keywords: ['history', 'sankalp', 'experience'],
      },
      {
        id: 'nav-contact',
        label: 'Contact',
        subtitle: PROFILE.email,
        group: 'Navigation',
        keywords: ['email', 'reach', 'location', 'hire', 'internship'],
      },
    ];

    const projectItems: PaletteCommand[] = PROJECTS.map((project) => ({
      id: `case-${project.id}`,
      label: `Open ${project.title} Case Study`,
      subtitle: project.subtitle,
      group: 'Case Studies',
      keywords: [project.category, project.subtitle, ...project.stack],
    }));

    const actionItems: PaletteCommand[] = [
      {
        id: 'action-motion',
        label: 'Change Motion Template',
        subtitle: 'Preview and switch live animation presets or copy CSS tokens',
        group: 'Actions',
        keywords: ['motion', 'animation', 'templates', 'easing', 'stagger', 'presets'],
      },
      {
        id: 'action-copy-email',
        label: 'Copy Email Address',
        subtitle: PROFILE.email,
        group: 'Actions',
        keywords: ['clipboard', 'mail', 'contact'],
      },
      {
        id: 'action-github',
        label: 'Open GitHub Profile',
        subtitle: 'github.com/abdul-hameed-786',
        group: 'Actions',
        keywords: ['code', 'repositories', 'external'],
      },
      {
        id: 'action-linkedin',
        label: 'Open LinkedIn Profile',
        subtitle: 'mohammed-abdul-hameed-08a941323',
        group: 'Actions',
        keywords: ['profile', 'network', 'external'],
      },
      {
        id: 'action-resume',
        label: 'Open Résumé (PDF)',
        subtitle: 'PDF résumé (opens in a new tab)',
        group: 'Actions',
        keywords: ['cv', 'pdf', 'resume'],
      },
    ];

    return [...navItems, ...projectItems, ...actionItems];
  }, []);

  const filtered = useMemo(
    () => filterPaletteCommands(commands, query),
    [commands, query],
  );

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeCommand = (cmd: PaletteCommand) => {
    onClose();

    if (cmd.id.startsWith('nav-')) {
      const targetId = cmd.id.replace('nav-', '');
      const section = document.getElementById(targetId);
      section?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (cmd.id.startsWith('case-')) {
      const projectId = cmd.id.replace('case-', '');
      onOpenProject(projectId);
      return;
    }

    switch (cmd.id) {
      case 'action-motion':
        onOpenMotionTemplates();
        break;
      case 'action-copy-email':
        onCopyEmail();
        break;
      case 'action-github':
        window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
        break;
      case 'action-linkedin':
        window.open(PROFILE.linkedinUrl, '_blank', 'noopener,noreferrer');
        break;
      case 'action-resume':
        if (onOpenResume) {
          onOpenResume();
        } else {
          window.open(PROFILE.resumeUrl, '_blank', 'noopener,noreferrer');
        }
        break;
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (event.key === 'Enter' && filtered[activeIndex]) {
        event.preventDefault();
        executeCommand(filtered[activeIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, activeIndex, onClose]);

  if (!isOpen) return null;

  const groups: PaletteCommand['group'][] = ['Navigation', 'Case Studies', 'Actions'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#07090F]/80 px-4 pt-20 sm:pt-28 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick-jump command palette"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0E1320] shadow-2xl"
      >
        {/* Search header */}
        <div className="flex items-center gap-3 border-b border-[#1E293B] px-4 py-3">
          <Search className="h-4 w-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Jump to a section, open a case study, or run an action..."
            aria-label="Filter quick-jump commands"
            className="w-full bg-transparent text-sm text-[#F1F5F9] placeholder:text-[#8294AC] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#1E293B] hover:text-[#F1F5F9] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[#94A3B8]">
              No matches for <span className="font-mono text-[#F1F5F9]">"{query}"</span>. Try searching for Leafnote, Stack, or Email.
            </p>
          ) : (
            groups.map((group) => {
              const items = filtered.filter((item) => item.group === group);
              if (items.length === 0) return null;

              return (
                <div key={group} className="mb-2 last:mb-0">
                  <p className="px-3 py-1.5 font-mono text-[11px] font-medium text-[#8294AC]">
                    {group}
                  </p>
                  <ul role="listbox" aria-label={group}>
                    {items.map((item) => {
                      const flatIndex = filtered.findIndex((entry) => entry.id === item.id);
                      const isActive = flatIndex === activeIndex;
                      const isExternal =
                        item.id === 'action-github' ||
                        item.id === 'action-linkedin' ||
                        item.id === 'action-resume';

                      return (
                        <li key={item.id} role="option" aria-selected={isActive}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(flatIndex)}
                            onClick={() => executeCommand(item)}
                            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#1E293B]/90 text-[#F1F5F9]'
                                : 'text-[#94A3B8] hover:bg-[#1E293B]/60 hover:text-[#F1F5F9]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#F1F5F9]">
                                {item.label}
                              </p>
                              <p className="truncate text-xs text-[#94A3B8]">{item.subtitle}</p>
                            </div>
                            <span className="shrink-0 text-[#8294AC]">
                              {item.id === 'action-copy-email' ? (
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : item.id === 'action-resume' ? (
                                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : isExternal ? (
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </div>

        {/* Minimal footer hint */}
        <div className="flex items-center justify-between border-t border-[#1E293B] bg-[#07090F]/60 px-4 py-2 font-mono text-[11px] text-[#8294AC]">
          <span>↑↓ Navigate · Enter Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
