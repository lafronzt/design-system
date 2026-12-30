#!/usr/bin/env node
// Installs the Orchestral Modernism Agent Skill for Codex (.agents/skills) and Claude Code (.claude/skills).
// Zero dependencies. Never overwrites or deletes anything it did not install without explicit confirmation.
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  readdirSync,
  readFileSync,
  rmSync,
  rmdirSync,
  statSync,
  writeFileSync,
  lstatSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = resolve(HERE, '../skills/orchestral-modernism');
const NAME = 'orchestral-modernism';
const MANIFEST = '.om-install.json';
const MARK_START = '<!-- orchestral-modernism:start -->';
const MARK_END = '<!-- orchestral-modernism:end -->';

const HELP = `Orchestral Modernism skill installer

Usage: node scripts/install-skill.mjs <command> [options]

Commands
  install     Copy the skill into the chosen agent directories
  update      Replace an installed copy with this version (only if installed by this tool)
  status      Show install locations, versions and drift
  verify      Exit non-zero if an installed copy differs from this source
  uninstall   Remove an installed copy (only files recorded in its manifest)
  agents-md   Create or append a delimited Orchestral Modernism block in ./AGENTS.md (project scope)

Options
  --agent <codex|claude|all>   Target agent(s)                    [default: all]
  --scope <user|project>       user = ~/…, project = ./…          [default: user]
  --project-dir <path>         Project root for --scope project   [default: cwd]
  --theme <editorial|engineering|institutional>  Theme for agents-md [default: editorial]
  --yes, -y                    Assume "yes" to confirmations (still refuses unsafe deletes)
  --dry-run                    Print what would happen; change nothing
  --help, -h

Locations
  Codex        user: ~/.agents/skills/${NAME}      project: <project>/.agents/skills/${NAME}
  Claude Code  user: ~/.claude/skills/${NAME}      project: <project>/.claude/skills/${NAME}
`;

/* ---------- args ---------- */
const argv = process.argv.slice(2);
const cmd = argv[0] && !argv[0].startsWith('-') ? argv[0] : undefined;
const opt = (n, d) => {
  const i = argv.indexOf(n);
  return i > -1 ? argv[i + 1] : d;
};
const has = (...n) => n.some((x) => argv.includes(x));
const agent = opt('--agent', 'all');
const scope = opt('--scope', 'user');
const projectDir = resolve(opt('--project-dir', process.cwd()));
const theme = opt('--theme', 'editorial');
const YES = has('--yes', '-y');
const DRY = has('--dry-run');

if (!cmd || has('--help', '-h')) {
  console.log(HELP);
  process.exit(cmd ? 0 : 1);
}
if (!['all', 'codex', 'claude'].includes(agent)) fail(`--agent must be codex|claude|all`);
if (!['user', 'project'].includes(scope)) fail(`--scope must be user|project`);

function fail(msg) {
  console.error(`error: ${msg}`);
  process.exit(2);
}
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const listFiles = (dir, base = dir) =>
  readdirSync(dir)
    .flatMap((n) => {
      const p = join(dir, n);
      const st = lstatSync(p);
      if (st.isSymbolicLink()) fail(`refusing to process symlink: ${p}`);
      return st.isDirectory() ? listFiles(p, base) : [relative(base, p)];
    })
    .filter((f) => f !== MANIFEST && !f.endsWith('.DS_Store'))
    .sort();
const skillVersion = () =>
  readFileSync(join(SOURCE, 'SKILL.md'), 'utf8').match(
    /version:\s*["']?(\d+\.\d+\.\d+)["']?/,
  )?.[1] ?? 'unknown';
const hashes = (dir) => Object.fromEntries(listFiles(dir).map((f) => [f, sha(join(dir, f))]));

function targets() {
  const base = scope === 'user' ? homedir() : projectDir;
  const t = [];
  if (agent !== 'claude') t.push({ agent: 'codex', dir: join(base, '.agents/skills', NAME) });
  if (agent !== 'codex') t.push({ agent: 'claude', dir: join(base, '.claude/skills', NAME) });
  return t;
}

async function confirm(q) {
  if (YES) {
    console.log(`${q} [y/N] y (--yes)`);
    return true;
  }
  if (!process.stdin.isTTY) {
    console.log(`${q} [y/N] n (non-interactive; pass --yes to confirm)`);
    return false;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const a = (await rl.question(`${q} [y/N] `)).trim().toLowerCase();
  rl.close();
  return a === 'y' || a === 'yes';
}

const readManifest = (dir) => {
  try {
    const path = join(dir, MANIFEST);
    if (!lstatSync(path).isFile()) return null;
    const manifest = JSON.parse(readFileSync(path, 'utf8'));
    if (
      manifest?.name !== NAME ||
      !/^\d+\.\d+\.\d+$/.test(manifest.version) ||
      !manifest.files ||
      typeof manifest.files !== 'object' ||
      Array.isArray(manifest.files) ||
      !Object.hasOwn(manifest.files, 'SKILL.md') ||
      Object.entries(manifest.files).some(
        ([file, hash]) =>
          file
            .split(/[\\/]/)
            .some((part) => !part || part === '.' || part === '..' || part === MANIFEST) ||
          resolve(dir, file) !== join(dir, file) ||
          typeof hash !== 'string' ||
          !/^[a-f0-9]{64}$/.test(hash),
      )
    )
      return null;
    return manifest;
  } catch {
    return null;
  }
};
const drift = (now, expected) => {
  const mod = [];
  const missing = [];
  const extra = [];
  for (const [f, h] of Object.entries(expected)) {
    if (!Object.hasOwn(now, f)) missing.push(f);
    else if (now[f] !== h) mod.push(f);
  }
  for (const f of Object.keys(now)) if (!Object.hasOwn(expected, f)) extra.push(f);
  return { mod, missing, extra, clean: !mod.length && !missing.length && !extra.length };
};
const cmpVer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
};

function copyIn(dir, sourceHashes, exists) {
  if (DRY) {
    console.log(`  [dry-run] would write ${Object.keys(sourceHashes).length} files to ${dir}`);
    return;
  }
  mkdirSync(dirname(dir), { recursive: true });
  const stage = mkdtempSync(join(dirname(dir), '.om-install-'));
  const next = join(stage, 'next');
  const previous = join(stage, 'previous');
  try {
    for (const f of Object.keys(sourceHashes)) {
      const to = join(next, f);
      mkdirSync(dirname(to), { recursive: true });
      cpSync(join(SOURCE, f), to);
    }
    writeFileSync(
      join(next, MANIFEST),
      JSON.stringify(
        {
          name: NAME,
          version: skillVersion(),
          installedAt: new Date().toISOString(),
          source: SOURCE,
          files: hashes(next),
        },
        null,
        2,
      ) + '\n',
    );
    if (exists) renameSync(dir, previous);
    try {
      renameSync(next, dir);
    } catch (error) {
      if (exists) {
        try {
          renameSync(previous, dir);
        } catch {
          fail(`Could not restore the previous installation. It is preserved at ${previous}.`);
        }
      }
      throw error;
    }
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

async function install(update) {
  let code = 0;
  const sourceHashes = hashes(SOURCE);
  for (const t of targets()) {
    console.log(`\n${t.agent} → ${t.dir}`);
    if (lstatSync(t.dir, { throwIfNoEntry: false })?.isSymbolicLink()) {
      fail(`refusing to process symlink: ${t.dir}`);
    }
    const exists = existsSync(t.dir);
    const m = exists ? readManifest(t.dir) : null;
    if (exists && !m) {
      console.log('  A directory already exists here that was NOT installed by this tool.');
      if (!(await confirm('  Replace it? Its contents will be deleted.'))) {
        console.log('  skipped.');
        code = 1;
        continue;
      }
    } else if (exists && m) {
      const current = hashes(t.dir);
      const d = drift(current, m.files);
      const sourceMatch = drift(current, sourceHashes).clean;
      const c = cmpVer(skillVersion(), m.version);
      if (!update) {
        console.log(`  Already installed (v${m.version}). Use "update" to upgrade.`);
        if (!d.clean)
          console.log(`  Local modifications: ${[...d.mod, ...d.missing, ...d.extra].join(', ')}`);
        continue;
      }
      if (c === 0 && d.clean && sourceMatch) {
        console.log(`  Already up to date (v${m.version}).`);
        continue;
      }
      if (
        c < 0 &&
        !(await confirm(
          `  Installed v${m.version} is NEWER than source v${skillVersion()}. Downgrade?`,
        ))
      ) {
        console.log('  skipped.');
        continue;
      }
      if (
        !d.clean &&
        !(await confirm(
          `  Local changes detected (${[...d.mod, ...d.missing, ...d.extra].join(', ')}). Overwrite?`,
        ))
      ) {
        console.log('  skipped.');
        code = 1;
        continue;
      }
    } else if (update) {
      console.log('  Not installed; run "install" first.');
      code = 1;
      continue;
    }
    copyIn(t.dir, sourceHashes, exists);
    console.log(`  ${DRY ? 'would install' : 'installed'} v${skillVersion()}`);
  }
  process.exit(code);
}

function status(verifyOnly) {
  let bad = false;
  const sourceHashes = hashes(SOURCE);
  for (const t of targets()) {
    const m = existsSync(t.dir) ? readManifest(t.dir) : null;
    if (!existsSync(t.dir)) {
      console.log(`${t.agent.padEnd(7)} not installed   ${t.dir}`);
      bad ||= verifyOnly;
      continue;
    }
    if (!m) {
      console.log(`${t.agent.padEnd(7)} UNMANAGED dir  ${t.dir} (not installed by this tool)`);
      bad = true;
      continue;
    }
    const current = hashes(t.dir);
    const d = drift(current, m.files);
    const sourceMatch = drift(current, sourceHashes).clean;
    const rel = cmpVer(m.version, skillVersion());
    const tag =
      rel < 0
        ? `outdated (source v${skillVersion()})`
        : rel > 0
          ? 'newer than source'
          : sourceMatch
            ? 'current'
            : 'differs from source';
    console.log(
      `${t.agent.padEnd(7)} v${m.version} ${tag}${d.clean ? '' : `, MODIFIED: ${[...d.mod, ...d.missing, ...d.extra].join(', ')}`}  ${t.dir}`,
    );
    if (rel !== 0 || !d.clean || !sourceMatch) bad = true;
  }
  process.exit(verifyOnly && bad ? 1 : 0);
}

async function uninstall() {
  let code = 0;
  for (const t of targets()) {
    console.log(`\n${t.agent} → ${t.dir}`);
    if (!existsSync(t.dir)) {
      console.log('  not installed.');
      continue;
    }
    if (lstatSync(t.dir).isSymbolicLink()) fail(`refusing to process symlink: ${t.dir}`);
    const m = readManifest(t.dir);
    if (!m || m.name !== NAME) {
      console.log(
        '  Refusing: no valid manifest, so this directory was not installed by this tool. Remove it manually if intended.',
      );
      code = 1;
      continue;
    }
    const d = drift(hashes(t.dir), m.files);
    if (
      !d.clean &&
      !(await confirm(
        `  Local changes found (${[...d.mod, ...d.extra].join(', ') || 'missing files'}). Remove managed files anyway? Extra files you added are kept.`,
      ))
    ) {
      console.log('  skipped.');
      code = 1;
      continue;
    }
    if (DRY) {
      console.log(`  [dry-run] would remove ${Object.keys(m.files).length} files`);
      continue;
    }
    for (const f of Object.keys(m.files)) rmSync(join(t.dir, f), { force: true });
    rmSync(join(t.dir, MANIFEST), { force: true });
    // prune empty directories bottom-up; leaves anything the user added
    const prune = (dir) => {
      for (const n of readdirSync(dir)) {
        const p = join(dir, n);
        if (statSync(p).isDirectory()) prune(p);
      }
      if (!readdirSync(dir).length) rmdirSync(dir);
    };
    prune(t.dir);
    console.log(
      existsSync(t.dir) ? '  removed managed files; kept files you added.' : '  removed.',
    );
  }
  process.exit(code);
}

async function agentsMd() {
  if (scope !== 'project')
    fail('agents-md only applies to --scope project (it edits ./AGENTS.md).');
  if (!['editorial', 'engineering', 'institutional'].includes(theme))
    fail(`unknown theme "${theme}"`);
  const tpl = join(SOURCE, 'assets/agents-templates', `${theme}.md`);
  if (!existsSync(tpl)) fail(`unknown theme "${theme}"`);
  const block = `${MARK_START}\n${readFileSync(tpl, 'utf8').trim()}\n${MARK_END}\n`;
  const file = join(projectDir, 'AGENTS.md');
  if (!existsSync(file)) {
    if (DRY) return console.log(`[dry-run] would create ${file}`);
    writeFileSync(file, `# AGENTS.md\n\n${block}`);
    return console.log(`created ${file}`);
  }
  const cur = readFileSync(file, 'utf8');
  if (cur.includes(MARK_START)) {
    if (
      !(await confirm(
        'AGENTS.md already has an Orchestral Modernism block. Replace that block (other content untouched)?',
      ))
    )
      return console.log('skipped.');
    const next = cur.replace(new RegExp(`${MARK_START}[\\s\\S]*?${MARK_END}\\n?`), block);
    if (!DRY) writeFileSync(file, next);
    return console.log(DRY ? '[dry-run] would replace block' : 'block replaced.');
  }
  if (
    !(await confirm(
      `Append an Orchestral Modernism (${theme}) block to existing ${file}? Existing content is preserved.`,
    ))
  )
    return console.log('skipped.');
  if (!DRY) writeFileSync(file, `${cur.replace(/\n*$/, '\n')}\n${block}`);
  console.log(DRY ? '[dry-run] would append block' : 'block appended.');
}

if (!existsSync(join(SOURCE, 'SKILL.md'))) fail(`skill source not found at ${SOURCE}`);
switch (cmd) {
  case 'install':
    await install(false);
    break;
  case 'update':
    await install(true);
    break;
  case 'status':
    status(false);
    break;
  case 'verify':
    status(true);
    break;
  case 'uninstall':
    await uninstall();
    break;
  case 'agents-md':
    await agentsMd();
    break;
  default:
    fail(`unknown command "${cmd}"\n\n${HELP}`);
}
