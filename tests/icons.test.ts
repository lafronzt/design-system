// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';

const dist = 'packages/icons/dist';

describe('@lafronzt/icons', () => {
  it('includes the generic icons the résumé site needs', async () => {
    const { iconNames, icon } = await import('../packages/icons/dist/index.js');
    for (const n of [
      'phone',
      'globe',
      'coffee',
      'contact',
      'zap',
      'book',
      'database',
      'house',
      'star',
    ])
      expect(iconNames, n).toContain(n);
    expect(icon('mail')).toContain('stroke="currentColor"');
  });

  it('ships opt-in brand marks as single-colour SVG with currentColor', async () => {
    const { brandIcon, brandNames } = await import('../packages/icons/dist/brands.js');
    expect(brandNames.length).toBe(20);
    for (const n of ['linkedin', 'github', 'aws', 'go', 'python', 'kubernetes'])
      expect(brandNames, n).toContain(n);
    const svg = brandIcon('github', { size: 16 });
    expect(svg).toContain('fill="currentColor"');
    expect(svg).toContain('aria-hidden="true"');
    expect(brandIcon('github', { title: 'GitHub profile' })).toContain(
      'role="img" aria-label="GitHub profile"',
    );
    expect(() => brandIcon('nope' as never)).toThrow();
  });

  it('ships CC BY 4.0 attribution and a trademark note for the brand marks', () => {
    expect(existsSync(`${dist}/THIRD-PARTY-NOTICES-BRANDS.txt`)).toBe(true);
    const notice = readFileSync(`${dist}/THIRD-PARTY-NOTICES-BRANDS.txt`, 'utf8');
    expect(notice).toMatch(/CC BY 4\.0/);
    expect(notice).toMatch(/trademarks of their respective/);
    expect(notice).toMatch(/Font Awesome/);
    const pkg = JSON.parse(readFileSync('packages/icons/package.json', 'utf8'));
    expect(pkg.exports['./brands']).toBeTruthy();
    expect(pkg.exports['./notices-brands.txt']).toBeTruthy();
  });
});
