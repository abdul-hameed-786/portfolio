import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  EDUCATION,
  CERTIFICATIONS,
  TIMELINE,
} from '../data/projects';
import {
  filterPaletteCommands,
  normalizeAngle,
  computeTilt,
  getProjectLinks,
  hasSensitivePersonalInfo,
  parseCaseStudyHash,
  buildCaseStudyHash,
  isPdfContentType,
  type PaletteCommand,
} from './portfolioLogic';

const sampleCommands: PaletteCommand[] = [
  {
    id: 'nav-work',
    label: 'Jump to Selected Work',
    subtitle: 'View flagship and featured projects',
    group: 'Navigation',
    keywords: ['projects', 'portfolio', 'work'],
  },
  {
    id: 'case-leafnote',
    label: 'Leafnote Case Study',
    subtitle: 'Gemini-Powered RAG Study Assistant',
    group: 'Case Studies',
    keywords: ['rag', 'embeddings', 'citations', 'gemini'],
  },
  {
    id: 'action-email',
    label: 'Copy Email Address',
    subtitle: PROFILE.email,
    group: 'Actions',
    keywords: ['contact', 'mail', 'clipboard'],
  },
];

test('filterPaletteCommands returns all items for empty or whitespace queries', () => {
  assert.equal(filterPaletteCommands(sampleCommands, '').length, 3);
  assert.equal(filterPaletteCommands(sampleCommands, '   ').length, 3);
});

test('filterPaletteCommands matches case-insensitively across multiple terms and keywords', () => {
  const byKeyword = filterPaletteCommands(sampleCommands, 'RAG CITATIONS');
  assert.equal(byKeyword.length, 1);
  assert.equal(byKeyword[0].id, 'case-leafnote');

  const none = filterPaletteCommands(sampleCommands, 'nonexistent-xyz');
  assert.equal(none.length, 0);
});

test('filterPaletteCommands ranks label matches ahead of keyword-only matches', () => {
  const ranked = filterPaletteCommands(
    [
      {
        id: 'nav-work',
        label: 'Selected Work',
        subtitle: 'Jump to projects',
        group: 'Navigation',
        keywords: ['leafnote'],
      },
      {
        id: 'case-leafnote',
        label: 'Open Leafnote Case Study',
        subtitle: 'Gemini RAG Assistant',
        group: 'Case Studies',
        keywords: ['rag'],
      },
    ],
    'Leafnote',
  );
  assert.equal(ranked[0].id, 'case-leafnote');
});

test('normalizeAngle wraps angles cleanly into [-180, 180]', () => {
  assert.equal(normalizeAngle(0), 0);
  assert.equal(normalizeAngle(370), 10);
  assert.equal(normalizeAngle(-190), 170);
  assert.equal(normalizeAngle(180), 180);
});

test('computeTilt clamps pointer offsets within maxDeg', () => {
  const center = computeTilt(0, 0, 8);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0 });

  const clamped = computeTilt(5, -5, 8);
  assert.deepEqual(clamped, { rotateX: 8, rotateY: 8 });
});

test('getProjectLinks falls back cleanly to GitHub profile when repoUrl is omitted', () => {
  const fallback = getProjectLinks({}, PROFILE.githubUrl);
  assert.equal(fallback.primaryRepoUrl, PROFILE.githubUrl);
  assert.equal(fallback.isProfileFallback, true);
  assert.equal(fallback.liveDemoUrl, null);

  const explicit = getProjectLinks(
    { repoUrl: 'https://github.com/example/repo', liveUrl: 'https://example.com' },
    PROFILE.githubUrl,
  );
  assert.equal(explicit.primaryRepoUrl, 'https://github.com/example/repo');
  assert.equal(explicit.isProfileFallback, false);
  assert.equal(explicit.liveDemoUrl, 'https://example.com');
});

test('public portfolio data respects privacy guardrails (no phone, DOB, or nationality)', () => {
  const serialized = JSON.stringify({
    PROFILE,
    PROJECTS,
    SKILL_GROUPS,
    EDUCATION,
    CERTIFICATIONS,
    TIMELINE,
  });
  assert.equal(hasSensitivePersonalInfo(serialized), false);
});

test('portfolio data includes all required flagship, featured, supporting projects and 6 certifications', () => {
  const ids = PROJECTS.map((p) => p.id);
  assert.ok(ids.includes('leafnote'));
  assert.ok(ids.includes('mind-hack'));
  assert.ok(ids.includes('netsage-ai'));
  assert.ok(ids.includes('cityclean'));
  assert.ok(ids.includes('ctrl-alt-defeat'));
  assert.ok(ids.includes('folio'));
  assert.equal(CERTIFICATIONS.length, 6);
  assert.equal(EDUCATION.length, 3);
  assert.equal(SKILL_GROUPS.length, 6);
});

test('parseCaseStudyHash and buildCaseStudyHash round-trip valid project IDs safely', () => {
  assert.equal(buildCaseStudyHash('leafnote'), '#case=leafnote');
  assert.equal(buildCaseStudyHash(null), '');
  assert.equal(parseCaseStudyHash('#case=leafnote'), 'leafnote');
  assert.equal(parseCaseStudyHash('case=mind-hack'), 'mind-hack');
  assert.equal(parseCaseStudyHash('#work'), null);
  assert.equal(parseCaseStudyHash('#case='), null);
  assert.equal(parseCaseStudyHash(''), null);
});

test('isPdfContentType identifies real PDF responses vs HTML SPA fallbacks', () => {
  assert.equal(isPdfContentType('application/pdf'), true);
  assert.equal(isPdfContentType('application/pdf; charset=utf-8'), true);
  assert.equal(isPdfContentType('text/html; charset=utf-8'), false);
  assert.equal(isPdfContentType(null), false);
});

