import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  DEFAULT_MOTION_TEMPLATE_ID,
  MOTION_STORAGE_KEY,
  buildMotionCssVariables,
  computeStaggerDelayMs,
  getMotionTemplate,
  resolveEffectiveMotionTemplate,
  type MotionTemplate,
  type MotionTemplateId,
} from '../../utils/motionTemplates';

interface MotionContextValue {
  selectedTemplateId: MotionTemplateId;
  activeTemplate: MotionTemplate;
  prefersReducedMotion: boolean;
  replayCount: number;
  setTemplateId: (id: MotionTemplateId) => void;
  replayMotion: () => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);

function readStoredTemplateId(): MotionTemplateId {
  if (typeof window === 'undefined') return DEFAULT_MOTION_TEMPLATE_ID;
  try {
    const stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
    return getMotionTemplate(stored).id;
  } catch {
    return DEFAULT_MOTION_TEMPLATE_ID;
  }
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedTemplateId, setSelectedTemplateId] = useState<MotionTemplateId>(
    readStoredTemplateId,
  );
  const [replayCount, setReplayCount] = useState(0);

  const activeTemplate = useMemo(
    () => resolveEffectiveMotionTemplate(selectedTemplateId, prefersReducedMotion),
    [selectedTemplateId, prefersReducedMotion],
  );

  // Sync CSS custom properties on document root so any element or custom CSS can consume the active template
  useEffect(() => {
    const root = document.documentElement;
    const vars = buildMotionCssVariables(activeTemplate);
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    root.dataset.motionTemplate = activeTemplate.id;
  }, [activeTemplate]);

  const setTemplateId = useCallback((id: MotionTemplateId) => {
    const valid = getMotionTemplate(id).id;
    setSelectedTemplateId(valid);
    setReplayCount((count) => count + 1);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, valid);
    } catch {
      // Ignore storage failures in private browsing contexts
    }
  }, []);

  const replayMotion = useCallback(() => {
    setReplayCount((count) => count + 1);
  }, []);

  const value = useMemo<MotionContextValue>(
    () => ({
      selectedTemplateId,
      activeTemplate,
      prefersReducedMotion,
      replayCount,
      setTemplateId,
      replayMotion,
    }),
    [selectedTemplateId, activeTemplate, prefersReducedMotion, replayCount, setTemplateId, replayMotion],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotionTemplate() {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error('useMotionTemplate must be used within a MotionProvider');
  }
  return ctx;
}

interface RevealProps {
  children: ReactNode;
  index?: number;
  className?: string;
  /** Render immediately without waiting for IntersectionObserver (for above-the-fold hero content) */
  immediate?: boolean;
}

export function Reveal({
  children,
  index = 0,
  className = '',
  immediate = false,
}: RevealProps) {
  const { activeTemplate, replayCount } = useMotionTemplate();
  const ref = useRef<HTMLDivElement>(null);
  const hasBeenVisibleRef = useRef<boolean>(activeTemplate.durationMs === 0);
  const [visible, setVisible] = useState<boolean>(
    () => activeTemplate.durationMs === 0,
  );

  useEffect(() => {
    if (activeTemplate.durationMs === 0) {
      hasBeenVisibleRef.current = true;
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const markVisibleNextFrame = () => {
      let innerFrame = 0;
      const outerFrame = window.requestAnimationFrame(() => {
        innerFrame = window.requestAnimationFrame(() => {
          hasBeenVisibleRef.current = true;
          setVisible(true);
        });
      });
      // Safety fallback so a throttled tab or drawer switch can never leave a card at opacity 0
      const safetyTimer = window.setTimeout(() => {
        hasBeenVisibleRef.current = true;
        setVisible(true);
      }, 220);

      return () => {
        window.cancelAnimationFrame(outerFrame);
        if (innerFrame) window.cancelAnimationFrame(innerFrame);
        window.clearTimeout(safetyTimer);
      };
    };

    if (immediate || hasBeenVisibleRef.current || typeof IntersectionObserver === 'undefined') {
      setVisible(false);
      return markVisibleNextFrame();
    }

    const rect = el.getBoundingClientRect();
    const inViewport = rect.top < window.innerHeight * 0.96 && rect.bottom > 0;
    if (inViewport) {
      setVisible(false);
      return markVisibleNextFrame();
    }

    setVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          hasBeenVisibleRef.current = true;
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -16px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTemplate.id, activeTemplate.durationMs, immediate, replayCount]);

  const delayMs = computeStaggerDelayMs(activeTemplate, index);

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      className={`motion-reveal ${className}`}
      style={{ transitionDelay: visible ? `${delayMs}ms` : '0ms' }}
    >
      {children}
    </div>
  );
}
