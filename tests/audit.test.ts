// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const AUDIT = resolve(import.meta.dirname, '../skills/orchestral-modernism/scripts/audit.mjs');

function audit(file: string, content: string) {
  const dir = mkdtempSync(join(tmpdir(), 'om-audit-'));
  writeFileSync(join(dir, file), content);
  const r = spawnSync('node', [AUDIT, dir], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

describe('skill audit script', () => {
  it('flags hard-coded hex colours, literal font stacks and !important', () => {
    const { code, out } = audit(
      'a.css',
      '.x { color: #681f2d; font-family: Georgia, serif; margin: 0 !important; }',
    );
    expect(code).not.toBe(0);
    expect(out).toContain('hex-color');
    expect(out).toContain('font-family-literal');
    expect(out).toContain('important');
  });

  it('does not flag token references, including font-family variables whose names contain "serif"', () => {
    const { code, out } = audit(
      'a.css',
      '.x { color: var(--om-color-text-primary); font-family: var(--om-font-family-serif); }',
    );
    expect(out).not.toContain('font-family-literal');
    expect(code).toBe(0);
  });

  it('honours a documented deviation', () => {
    const { code } = audit(
      'a.css',
      '.x { color: #fff; } /* om-deviation: third-party brand colour required by licence */',
    );
    expect(code).toBe(0);
  });
});
