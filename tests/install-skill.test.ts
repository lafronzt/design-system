// @vitest-environment node
import { describe, expect, it, beforeEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const SCRIPT = resolve(__dirname, '../scripts/install-skill.mjs');
let proj: string;
const run = (args: string[], env: Record<string, string> = {}) =>
  spawnSync('node', [SCRIPT, ...args, '--scope', 'project', '--project-dir', proj], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
    input: '',
  });
const codex = () => join(proj, '.agents/skills/orchestral-modernism');
const claude = () => join(proj, '.claude/skills/orchestral-modernism');

beforeEach(() => {
  proj = mkdtempSync(join(tmpdir(), 'om-skill-'));
});

describe('skill installer', () => {
  it('installs to both agents with a manifest and verifies clean', () => {
    expect(run(['install']).status).toBe(0);
    for (const d of [codex(), claude()]) {
      expect(existsSync(join(d, 'SKILL.md'))).toBe(true);
      expect(existsSync(join(d, '.om-install.json'))).toBe(true);
    }
    expect(run(['verify']).status).toBe(0);
  });

  it('supports single-agent installs', () => {
    expect(run(['install', '--agent', 'claude']).status).toBe(0);
    expect(existsSync(claude())).toBe(true);
    expect(existsSync(codex())).toBe(false);
  });

  it('refuses to replace an unmanaged directory without confirmation', () => {
    mkdirSync(codex(), { recursive: true });
    writeFileSync(join(codex(), 'SKILL.md'), "someone else's skill");
    const r = run(['install', '--agent', 'codex']);
    expect(r.status).toBe(1);
    expect(readFileSync(join(codex(), 'SKILL.md'), 'utf8')).toBe("someone else's skill");
    expect(run(['install', '--agent', 'codex', '--yes']).status).toBe(0);
    expect(readFileSync(join(codex(), 'SKILL.md'), 'utf8')).toContain('orchestral-modernism');
  });

  it('detects local modification and does not overwrite it on update without confirmation', () => {
    run(['install', '--agent', 'claude']);
    const f = join(claude(), 'references/color.md');
    writeFileSync(f, 'my edits');
    expect(run(['verify', '--agent', 'claude']).status).toBe(1);
    const u = run(['update', '--agent', 'claude']);
    expect(u.status).toBe(1);
    expect(readFileSync(f, 'utf8')).toBe('my edits');
    expect(run(['update', '--agent', 'claude', '--yes']).status).toBe(0);
    expect(readFileSync(f, 'utf8')).not.toBe('my edits');
  });

  it('verifies against same-version source content and refreshes the install', () => {
    const fork = join(proj, 'source');
    mkdirSync(join(fork, 'scripts'), { recursive: true });
    const script = join(fork, 'scripts/install-skill.mjs');
    cpSync(SCRIPT, script);
    const skill = join(fork, 'skills/orchestral-modernism');
    cpSync(resolve(__dirname, '../skills/orchestral-modernism'), skill, { recursive: true });
    const call = (action: string) =>
      spawnSync(
        'node',
        [script, action, '--scope', 'project', '--project-dir', proj, '--agent', 'codex'],
        {
          encoding: 'utf8',
          input: '',
        },
      );

    expect(call('install').status).toBe(0);
    writeFileSync(join(skill, 'references/color.md'), 'Updated guidance at the same version.');
    expect(call('verify').status).toBe(1);
    expect(call('update').status).toBe(0);
    expect(call('verify').status).toBe(0);
    expect(readFileSync(join(codex(), 'references/color.md'), 'utf8')).toBe(
      'Updated guidance at the same version.',
    );
  });

  it('refuses deletion with an invalid manifest even with confirmation', () => {
    expect(run(['install', '--agent', 'codex']).status).toBe(0);
    const path = join(codex(), '.om-install.json');
    const manifest = JSON.parse(readFileSync(path, 'utf8'));
    manifest.files['../outside.md'] = '0'.repeat(64);
    writeFileSync(path, JSON.stringify(manifest));
    expect(run(['uninstall', '--agent', 'codex', '--yes']).status).toBe(1);
    expect(existsSync(join(codex(), 'SKILL.md'))).toBe(true);
  });

  it('uninstall removes only managed files and refuses unmanaged directories', () => {
    run(['install', '--agent', 'claude']);
    writeFileSync(join(claude(), 'my-notes.md'), 'keep me');
    expect(run(['uninstall', '--agent', 'claude', '--yes']).status).toBe(0);
    expect(existsSync(join(claude(), 'SKILL.md'))).toBe(false);
    expect(readFileSync(join(claude(), 'my-notes.md'), 'utf8')).toBe('keep me');

    mkdirSync(codex(), { recursive: true });
    writeFileSync(join(codex(), 'SKILL.md'), 'unmanaged');
    expect(run(['uninstall', '--agent', 'codex', '--yes']).status).toBe(1);
    expect(existsSync(join(codex(), 'SKILL.md'))).toBe(true);
  });

  it('dry-run changes nothing', () => {
    expect(run(['install', '--dry-run']).status).toBe(0);
    expect(existsSync(codex())).toBe(false);
  });

  it('agents-md creates, appends with confirmation, and preserves existing content', () => {
    expect(run(['agents-md', '--theme', 'engineering']).status).toBe(0);
    expect(readFileSync(join(proj, 'AGENTS.md'), 'utf8')).toContain('data-theme="engineering"');

    const other = mkdtempSync(join(tmpdir(), 'om-agents-'));
    writeFileSync(join(other, 'AGENTS.md'), '# Mine\n\nkeep this\n');
    const go = (extra: string[]) =>
      spawnSync(
        'node',
        [SCRIPT, 'agents-md', '--scope', 'project', '--project-dir', other, ...extra],
        { encoding: 'utf8', input: '' },
      );
    expect(go([]).status).toBe(0); // declined (non-interactive) → untouched
    expect(readFileSync(join(other, 'AGENTS.md'), 'utf8')).toBe('# Mine\n\nkeep this\n');
    go(['--yes']);
    const after = readFileSync(join(other, 'AGENTS.md'), 'utf8');
    expect(after).toContain('keep this');
    expect(after).toContain('orchestral-modernism:start');
  });
});

describe('skill version detection', () => {
  it('reads the version regardless of YAML quote style (Prettier rewrites quotes)', () => {
    const out = spawnSync(
      'node',
      [
        SCRIPT,
        'install',
        '--scope',
        'project',
        '--project-dir',
        mkdtempSync(join(tmpdir(), 'om-skill-')),
        '--dry-run',
      ],
      { encoding: 'utf8', input: '' },
    ).stdout;
    expect(out).toMatch(/v\d+\.\d+\.\d+/);
    expect(out).not.toContain('unknown');
  });
});
