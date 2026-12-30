import { readFileSync, writeFileSync } from 'node:fs';

const tokensManifest = new URL('../packages/tokens/package.json', import.meta.url);
const skillFile = new URL('../skills/orchestral-modernism/SKILL.md', import.meta.url);
const { version } = JSON.parse(readFileSync(tokensManifest, 'utf8'));
const skill = readFileSync(skillFile, 'utf8');
const metadataVersion =
  /^(---\n[\s\S]*?\nmetadata:\n(?:[ \t]+[^\n]*\n)*?[ \t]+version:)[^\n]+(?=\n)/;

if (!metadataVersion.test(skill)) throw new Error('Missing metadata.version in SKILL.md');
const updated = skill.replace(metadataVersion, (_, prefix) => `${prefix} '${version}'`);
if (updated !== skill) writeFileSync(skillFile, updated);
console.log(`Agent skill version: ${version}`);
