// @vitest-environment node
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compile } from 'tailwindcss';

const require = createRequire(import.meta.url);
const ROOT = resolve(import.meta.dirname, '..');
const bridge = readFileSync(resolve(ROOT, 'packages/tailwind/dist/theme.css'), 'utf8');

/** Compiles real Tailwind v4 (default theme + utilities) with the bridge imported, returning CSS for the given class names. */
async function css(candidates: string[]) {
  const compiler = await compile(`@import 'tailwindcss';\n${bridge}`, {
    base: ROOT,
    async loadStylesheet(id, base) {
      const path = id.startsWith('tailwindcss')
        ? require.resolve(id === 'tailwindcss' ? 'tailwindcss/index.css' : id)
        : resolve(base, id);
      return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
    },
  });
  return compiler.build(candidates);
}

describe('@lafronzt/tailwind bridge (compiled with Tailwind v4)', () => {
  it('maps utilities to design-system CSS variables so they follow theme and mode', async () => {
    const out = await css([
      'bg-surface-raised',
      'text-ink-primary',
      'border-rule-default',
      'rounded-control',
      'shadow-raised',
      'font-serif',
      'text-sm',
    ]);
    expect(out).toMatch(
      /\.bg-surface-raised\s*{\s*background-color:\s*var\(--om-color-surface-raised\)/,
    );
    expect(out).toMatch(/\.text-ink-primary\s*{\s*color:\s*var\(--om-color-text-primary\)/);
    expect(out).toMatch(
      /\.border-rule-default\s*{\s*border-color:\s*var\(--om-color-border-default\)/,
    );
    expect(out).toMatch(/\.rounded-control\s*{\s*border-radius:\s*var\(--om-shape-control\)/);
    expect(out).toMatch(/\.font-serif\s*{\s*font-family:\s*var\(--om-font-family-serif\)/);
  });

  it("removes Tailwind's default palette, radii and shadows so tokens cannot be bypassed", async () => {
    const out = await css([
      'bg-red-500',
      'text-blue-600',
      'rounded-md',
      'rounded-lg',
      'shadow-lg',
      'shadow-md',
    ]);
    for (const cls of [
      'bg-red-500',
      'text-blue-600',
      'rounded-md',
      'rounded-lg',
      'shadow-lg',
      'shadow-md',
    ])
      expect(out).not.toContain(`.${cls}`);
  });

  it('only references custom properties that the core tokens define', async () => {
    const tokensCss = readFileSync(resolve(ROOT, 'packages/tokens/dist/css/tokens.css'), 'utf8');
    const used = [...new Set([...bridge.matchAll(/var\((--om-[a-z0-9-]+)\)/g)].map((m) => m[1]!))];
    const missing = used.filter((v) => !tokensCss.includes(`${v}:`));
    expect(missing).toEqual([]);
  });
});
