export type MotionTemplateId =
  | 'optical-precision'
  | 'prism-glide'
  | 'aperture-snap'
  | 'still';

export interface MotionTemplate {
  id: MotionTemplateId;
  name: string;
  tagline: string;
  description: string;
  durationMs: number;
  staggerMs: number;
  easing: string;
  offsetX: number;
  offsetY: number;
  scaleFrom: number;
  hoverLiftPx: number;
}

export const MOTION_STORAGE_KEY = 'mah_portfolio_motion_template_v1';

export const MOTION_TEMPLATES: MotionTemplate[] = [
  {
    id: 'optical-precision',
    name: 'Optical Precision',
    tagline: 'Balanced settle · Default',
    description:
      'Disciplined deceleration curve with subtle vertical travel and tight card stagger designed for engineering case studies.',
    durationMs: 420,
    staggerMs: 55,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    offsetX: 0,
    offsetY: 18,
    scaleFrom: 0.985,
    hoverLiftPx: 3,
  },
  {
    id: 'prism-glide',
    name: 'Prism Glide',
    tagline: 'Editorial drift · Smooth',
    description:
      'Unhurried lateral entrance with gentle scale expansion inspired by refracted glass planes sliding into alignment.',
    durationMs: 620,
    staggerMs: 85,
    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    offsetX: -22,
    offsetY: 8,
    scaleFrom: 0.975,
    hoverLiftPx: 4,
  },
  {
    id: 'aperture-snap',
    name: 'Aperture Snap',
    tagline: 'Fast & minimal · High density',
    description:
      'Tight, low-travel transitions tuned for recruiters scanning projects and credentials rapidly without waiting on long reveals.',
    durationMs: 240,
    staggerMs: 30,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    offsetX: 0,
    offsetY: 10,
    scaleFrom: 0.992,
    hoverLiftPx: 2,
  },
  {
    id: 'still',
    name: 'Still',
    tagline: 'Zero motion · Accessible',
    description:
      'Disables entrance transforms and hover lifts completely for immediate zero-motion reading, matching prefers-reduced-motion.',
    durationMs: 0,
    staggerMs: 0,
    easing: 'linear',
    offsetX: 0,
    offsetY: 0,
    scaleFrom: 1,
    hoverLiftPx: 0,
  },
];

export const DEFAULT_MOTION_TEMPLATE_ID: MotionTemplateId = 'optical-precision';

export function getMotionTemplate(
  id: string | null | undefined,
): MotionTemplate {
  return (
    MOTION_TEMPLATES.find((template) => template.id === id) ??
    MOTION_TEMPLATES[0]
  );
}

export function resolveEffectiveMotionTemplate(
  selectedId: MotionTemplateId,
  prefersReducedMotion: boolean,
): MotionTemplate {
  if (prefersReducedMotion) {
    return getMotionTemplate('still');
  }
  return getMotionTemplate(selectedId);
}

export function computeStaggerDelayMs(
  template: MotionTemplate,
  index: number,
  maxSteps = 8,
): number {
  if (template.durationMs <= 0 || template.staggerMs <= 0 || index <= 0) {
    return 0;
  }
  const clampedIndex = Math.min(index, maxSteps);
  return clampedIndex * template.staggerMs;
}

export function buildMotionCssVariables(
  template: MotionTemplate,
): Record<string, string> {
  return {
    '--motion-duration': `${template.durationMs}ms`,
    '--motion-stagger': `${template.staggerMs}ms`,
    '--motion-easing': template.easing,
    '--motion-offset-x': `${template.offsetX}px`,
    '--motion-offset-y': `${template.offsetY}px`,
    '--motion-scale-from': String(template.scaleFrom),
    '--motion-hover-lift': `-${template.hoverLiftPx}px`,
  };
}

export function formatMotionCssSnippet(template: MotionTemplate): string {
  const vars = buildMotionCssVariables(template);
  const lines = Object.entries(vars).map(([key, value]) => `  ${key}: ${value};`);
  return `/* ${template.name} — ${template.tagline} */
:root {
${lines.join('\n')}
}

.motion-reveal {
  opacity: 0;
  transform: translate3d(var(--motion-offset-x), var(--motion-offset-y), 0)
    scale(var(--motion-scale-from));
  transition:
    opacity var(--motion-duration) var(--motion-easing),
    transform var(--motion-duration) var(--motion-easing);
}

.motion-reveal[data-visible="true"] {
  opacity: 1;
  transform: translate3d(0, 0, 0) scale(1);
}`;
}
