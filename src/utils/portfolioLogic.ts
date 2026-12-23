import type { ProjectItem } from '../data/projects';

export interface PaletteCommand {
  id: string;
  label: string;
  subtitle: string;
  group: 'Navigation' | 'Case Studies' | 'Actions';
  keywords: string[];
  shortcut?: string;
}

export function filterPaletteCommands(
  commands: PaletteCommand[],
  rawQuery: string,
): PaletteCommand[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return commands;
  }

  return commands
    .map((cmd, index) => {
      const label = cmd.label.toLowerCase();
      const subtitle = cmd.subtitle.toLowerCase();
      const haystack = [label, subtitle, cmd.group.toLowerCase(), ...cmd.keywords.map((k) => k.toLowerCase())].join(' ');
      const terms = query.split(/\s+/);
      const matches = terms.every((term) => haystack.includes(term));
      if (!matches) return null;

      let score = 0;
      if (label.includes(query)) score += 3;
      else if (terms.every((term) => label.includes(term))) score += 2;
      else if (subtitle.includes(query)) score += 1;

      return { cmd, score, index };
    })
    .filter((entry): entry is { cmd: PaletteCommand; score: number; index: number } => entry !== null)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.cmd);
}

export function normalizeAngle(deg: number): number {
  const wrapped = ((deg % 360) + 360) % 360;
  return wrapped > 180 ? wrapped - 360 : wrapped;
}

export function clampValue(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeTilt(
  offsetXRatio: number,
  offsetYRatio: number,
  maxDeg = 7,
): { rotateX: number; rotateY: number } {
  const clampedX = clampValue(offsetXRatio, -1, 1);
  const clampedY = clampValue(offsetYRatio, -1, 1);
  return {
    rotateX: Number((-clampedY * maxDeg).toFixed(2)),
    rotateY: Number((clampedX * maxDeg).toFixed(2)),
  };
}

export function getProjectLinks(
  project: Pick<ProjectItem, 'liveUrl' | 'repoUrl'>,
  githubProfileUrl: string,
): {
  primaryRepoUrl: string;
  isProfileFallback: boolean;
  liveDemoUrl: string | null;
} {
  const trimmedRepo = project.repoUrl?.trim();
  const trimmedLive = project.liveUrl?.trim();

  if (trimmedRepo) {
    return {
      primaryRepoUrl: trimmedRepo,
      isProfileFallback: false,
      liveDemoUrl: trimmedLive || null,
    };
  }

  return {
    primaryRepoUrl: githubProfileUrl,
    isProfileFallback: true,
    liveDemoUrl: trimmedLive || null,
  };
}

export function hasSensitivePersonalInfo(text: string): boolean {
  // Detect phone numbers (+91 or 10-digit standalone sequences) and explicit DOB / nationality labels
  const phonePattern = /(?:\+?\d{1,3}[\s-]?)?(?:\(\d{3}\)|\b[6-9]\d{9}\b|\b\d{3}[\s-]\d{3}[\s-]\d{4}\b)/;
  const labelPattern = /\b(date of birth|d\.o\.b|nationality)\b/i;
  return phonePattern.test(text) || labelPattern.test(text);
}

export function parseCaseStudyHash(hash: string): string | null {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned.startsWith('case=')) return null;
  const rawId = cleaned.slice('case='.length).trim();
  if (!rawId) return null;
  try {
    return decodeURIComponent(rawId);
  } catch {
    return null;
  }
}

export function buildCaseStudyHash(projectId: string | null): string {
  if (!projectId) return '';
  return `#case=${encodeURIComponent(projectId.trim())}`;
}

export function isPdfContentType(contentType: string | null): boolean {
  if (!contentType) return false;
  return contentType.toLowerCase().includes('application/pdf');
}

