#!/usr/bin/env node
// sync-skills.mjs — copy the skills listed in skills.sync.json from their pack repos into skills/.
//
// The pack repos stay the source of truth; skills/ here is a generated mirror so that
// `npx skills add iart-ai/motion-skills` and `/plugin marketplace add iart-ai/motion-skills` work.
//
//   node tools/sync-skills.mjs            clone each pack (depth 1), replace skills/, then check
//   node tools/sync-skills.mjs --check    only check skills/ (used on pull requests)
//   SYNC_LOCAL_ROOT=../ node tools/sync-skills.mjs   read packs from local clones instead of GitHub
//
// Older packs keep their verify helpers in a repo-level scripts/ folder, which an installed
// skill does not get. The sync copies those helpers into skills/<name>/scripts/ (never over a
// file the skill already has), so `scripts/contact-sheet.sh` in SKILL.md resolves next to it.
//
// The check fails (and the workflow commits nothing) when two skills share a `name:`, a
// folder name differs from its `name:`, or SKILL.md points at a scripts/ or references/ file
// that is missing.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const skillsDir = path.join(root, 'skills');
const config = JSON.parse(readFileSync(path.join(root, 'skills.sync.json'), 'utf8'));
const checkOnly = process.argv.includes('--check');

function frontmatterName(file) {
  const fm = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/);
  return fm?.[1].match(/^name:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1];
}

function sync() {
  const localRoot = process.env.SYNC_LOCAL_ROOT;
  const tmp = mkdtempSync(path.join(tmpdir(), 'skills-sync-'));
  const packs = new Map();
  const packDir = (repo) => {
    if (packs.has(repo)) return packs.get(repo);
    let dir;
    if (localRoot) dir = path.resolve(localRoot, repo.split('/')[1]);
    else {
      dir = path.join(tmp, repo.replace('/', '__'));
      execFileSync('git', ['clone', '--quiet', '--depth', '1', `https://github.com/${repo}.git`, dir], { stdio: 'inherit' });
    }
    packs.set(repo, dir);
    return dir;
  };

  rmSync(skillsDir, { recursive: true, force: true });
  for (const { repo, skill } of config.skills) {
    const pack = packDir(repo);
    const src = path.join(pack, 'skills', skill);
    if (!existsSync(path.join(src, 'SKILL.md'))) throw new Error(`${repo}: skills/${skill}/SKILL.md not found`);
    const dest = path.join(skillsDir, skill);
    cpSync(src, dest, { recursive: true });

    const packScripts = path.join(pack, 'scripts');
    if (existsSync(packScripts)) {
      cpSync(packScripts, path.join(dest, 'scripts'), { recursive: true, force: false, errorOnExist: false });
    }
    console.log(`synced ${repo} → skills/${skill}`);
  }
  rmSync(tmp, { recursive: true, force: true });
}

function check() {
  const errors = [];
  const seen = new Map();
  for (const dir of readdirSync(skillsDir)) {
    const skillMd = path.join(skillsDir, dir, 'SKILL.md');
    if (!statSync(path.join(skillsDir, dir)).isDirectory()) continue;
    if (!existsSync(skillMd)) { errors.push(`skills/${dir}: no SKILL.md`); continue; }
    const name = frontmatterName(skillMd);
    if (!name) errors.push(`skills/${dir}/SKILL.md: no name in frontmatter`);
    else if (name !== dir) errors.push(`skills/${dir}: name is "${name}", folder is "${dir}"`);
    if (name && seen.has(name)) errors.push(`duplicate skill name "${name}": skills/${seen.get(name)} and skills/${dir}`);
    if (name) seen.set(name, dir);

    const text = readFileSync(skillMd, 'utf8');
    for (const [, folder, ref] of text.matchAll(/(?<![\w./-])(?:\.\/)?(scripts|references)\/([\w.-]+(?:\/[\w.-]+)*)/g)) {
      if (!existsSync(path.join(skillsDir, dir, folder, ref))) errors.push(`skills/${dir}/SKILL.md: ${folder}/${ref} is missing`);
    }
  }
  const listed = config.skills.map((s) => s.skill).sort();
  const present = [...seen.values()].sort();
  if (listed.join() !== present.join()) errors.push(`skills/ (${present.join(', ')}) does not match skills.sync.json (${listed.join(', ')})`);

  if (errors.length) {
    console.error(errors.map((e) => `✗ ${e}`).join('\n'));
    process.exit(1);
  }
  console.log(`✓ ${present.length} skills, unique names, every scripts/ and references/ link resolves`);
}

if (!checkOnly) sync();
check();
