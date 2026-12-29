import axe from 'axe-core';
import { expect } from 'vitest';

/** Runs axe against a container. Colour contrast needs real layout, so it is covered by tokens:contrast + Playwright instead. */
export async function expectNoAxeViolations(node: Element = document.body) {
  const results = await axe.run(node, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
  expect(summary, summary.join('\n')).toEqual([]);
}
