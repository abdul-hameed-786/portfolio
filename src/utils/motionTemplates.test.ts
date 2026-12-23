import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOTION_TEMPLATES,
  DEFAULT_MOTION_TEMPLATE_ID,
  getMotionTemplate,
  resolveEffectiveMotionTemplate,
  computeStaggerDelayMs,
  buildMotionCssVariables,
  formatMotionCssSnippet,
} from './motionTemplates';

test('getMotionTemplate returns matching preset and falls back to default for invalid IDs', () => {
  assert.equal(getMotionTemplate('prism-glide').id, 'prism-glide');
  assert.equal(getMotionTemplate('unknown-preset').id, DEFAULT_MOTION_TEMPLATE_ID);
  assert.equal(getMotionTemplate(null).id, DEFAULT_MOTION_TEMPLATE_ID);
});

test('resolveEffectiveMotionTemplate forces still preset when prefers-reduced-motion is true', () => {
  const effective = resolveEffectiveMotionTemplate('prism-glide', true);
  assert.equal(effective.id, 'still');
  assert.equal(effective.durationMs, 0);
  assert.equal(effective.offsetX, 0);
  assert.equal(effective.offsetY, 0);

  const normal = resolveEffectiveMotionTemplate('aperture-snap', false);
  assert.equal(normal.id, 'aperture-snap');
  assert.equal(normal.durationMs, 240);
});

test('computeStaggerDelayMs clamps high indices and returns 0 for still template', () => {
  const optical = getMotionTemplate('optical-precision');
  assert.equal(computeStaggerDelayMs(optical, 0), 0);
  assert.equal(computeStaggerDelayMs(optical, 3), 165);
  assert.equal(computeStaggerDelayMs(optical, 20, 6), 6 * optical.staggerMs);

  const still = getMotionTemplate('still');
  assert.equal(computeStaggerDelayMs(still, 4), 0);
});

test('buildMotionCssVariables and formatMotionCssSnippet emit valid compositor-only CSS tokens', () => {
  for (const template of MOTION_TEMPLATES) {
    const vars = buildMotionCssVariables(template);
    assert.equal(vars['--motion-duration'], `${template.durationMs}ms`);
    assert.equal(vars['--motion-easing'], template.easing);

    const snippet = formatMotionCssSnippet(template);
    assert.ok(snippet.includes(template.name));
    assert.ok(snippet.includes('--motion-offset-x'));
    assert.ok(snippet.includes('translate3d'));
  }
});
