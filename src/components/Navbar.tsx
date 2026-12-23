import { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { PROFILE } from '../data/projects';
import { useMotionTemplate } from './motion/MotionPrimitives';

interface NavbarProps {
  onOpenPalette: () => void;
}

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Stack', href: '#stack' },
  { label: 'Credentials', href: '#credentials' },
  { label: 'Timeline', href: '#timeline' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ onOpenPalette }: NavbarProps) {
  const { activeTemplate } = useMotionTemplate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[#1E293B] bg-[#07090F]/92 backdrop-blur-md'
          : 'border-[#1E293B]/60 bg-[#07090F]/75 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Single-line monogram */}
        <a
          href="#top"
          className="font-mono text-sm font-semibold tracking-wider text-[#F1F5F9] transition-colors hover:text-[#38BDF8] whitespace-nowrap shrink-0"
          aria-label={`${PROFILE.name} — Back to top`}
        >
          [{PROFILE.initials}]
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94A3B8]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 transition-colors hover:text-[#F1F5F9] whitespace-nowrap shrink-0 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#38BDF8] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Quick-jump command palette trigger (+ mobile nav toggle) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open quick-jump command palette (Ctrl+K)"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0E1320] px-3 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#38BDF8]/50 hover:text-[#F1F5F9] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Quick Jump</span>
            <kbd className="font-mono text-[11px] text-[#8294AC]">Ctrl+K</kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1E293B] bg-[#0E1320] text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/50 md:hidden cursor-pointer shrink-0"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Lightweight compositor-only scroll progress beam */}
      {activeTemplate.durationMs > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-gradient-to-r from-[#38BDF8] via-[#6366F1] to-[#38BDF8] will-change-transform"
          style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
        />
      )}

      {/* Mobile drawer panel */}
      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t border-[#1E293B] bg-[#0E1320] px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-[#F1F5F9] transition-colors hover:bg-[#1E293B]/60 hover:text-[#38BDF8]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
