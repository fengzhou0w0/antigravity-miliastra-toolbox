#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Check or sync upstream reference docs & track upstream skill changes from duduk233.
// Default mode is --check (read-only). Pass --sync to update references/tools.md and UPSTREAM_LOCK.json.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');
const skillsRoot = join(repoRoot, 'skills');
const lockPath = join(skillsRoot, 'UPSTREAM_LOCK.json');

const TOOLBOX_REPO = 'https://github.com/duduk233/Miliastra-toolbox.git';
const DSH_PLUGIN_REPO = 'https://github.com/duduk233/dsh-plugin-miliastra-toolbox.git';
const TOOLBOX_RAW = 'https://raw.githubusercontent.com/duduk233/Miliastra-toolbox/main';
const DSH_PLUGIN_RAW = 'https://raw.githubusercontent.com/duduk233/dsh-plugin-miliastra-toolbox/main';

const TRACKED_FILES = [
  { path: 'skills/miliastra-knowledge/references/tools.md', syncMode: 'overwrite' },
  { path: 'skills/miliastra-knowledge/SKILL.md', syncMode: 'track-only' },
  { path: 'skills/miliastra-knowledge-lua/SKILL.md', syncMode: 'track-only' },
];

const rawArgs = process.argv.slice(2);
const doSync = rawArgs.includes('--sync');

function resolveLocalMirrorArg(argv) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--local-mirror' && argv[i + 1]) {
      return resolve(argv[i + 1]);
    }
  }
  return process.env.MILIASTRA_LOCAL_MIRROR_DIR ? resolve(process.env.MILIASTRA_LOCAL_MIRROR_DIR) : null;
}

const localMirrorRoot = resolveLocalMirrorArg(rawArgs);

function readLocalCommit(repoDir, repoName) {
  if (existsSync(join(repoDir, '.git'))) {
    try {
      return execFileSync('git', ['rev-parse', 'HEAD'], {
        cwd: repoDir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim();
    } catch {}
  }
  const reportPath = join(localMirrorRoot, 'upstream', 'sync-report.json');
  if (existsSync(reportPath)) {
    try {
      const report = JSON.parse(readFileSync(reportPath, 'utf8'));
      const entry = report?.repos?.find((r) => r.name === repoName);
      if (entry?.commit) return entry.commit;
    } catch {}
  }
  return 'local-mirror';
}

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function normalizeLf(text) {
  return text.replace(/\r\n/g, '\n');
}

function getRemoteHead(repoUrl) {
  const out = execFileSync('git', ['ls-remote', repoUrl, 'HEAD'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  const sha = out.split(/\s+/)[0];
  if (!sha) throw new Error(`Failed to resolve HEAD for ${repoUrl}`);
  return sha;
}

async function fetchText(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
    return await res.text();
  } catch (err) {
    const code = err?.cause?.code ?? '';
    if (code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' || code === 'SELF_SIGNED_CERT_IN_CHAIN') {
      return execFileSync('curl', ['-fsSL', url], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    }
    throw err;
  }
}

function readLock() {
  if (!existsSync(lockPath)) return null;
  try {
    return JSON.parse(readFileSync(lockPath, 'utf8'));
  } catch {
    return null;
  }
}

const prevLock = readLock();
console.log(`[upstream] Mode: ${doSync ? 'SYNC' : 'CHECK'}`);

let toolboxSha;
let dshPluginSha;
let dshPkgText;
let readTrackedFile;

if (localMirrorRoot) {
  const tbDir = join(localMirrorRoot, 'upstream', 'Miliastra-toolbox');
  const dshDir = join(localMirrorRoot, 'upstream', 'dsh-plugin-miliastra-toolbox');
  if (!existsSync(tbDir) || !existsSync(dshDir)) {
    throw new Error(`Local source directories missing under ${join(localMirrorRoot, 'upstream')}`);
  }
  toolboxSha = readLocalCommit(tbDir, 'Miliastra-toolbox');
  dshPluginSha = readLocalCommit(dshDir, 'dsh-plugin-miliastra-toolbox');
  dshPkgText = readFileSync(join(dshDir, 'package.json'), 'utf8');
  readTrackedFile = async (relPath) => readFileSync(join(tbDir, relPath), 'utf8');
} else {
  [toolboxSha, dshPluginSha, dshPkgText] = await Promise.all([
    Promise.resolve().then(() => getRemoteHead(TOOLBOX_REPO)),
    Promise.resolve().then(() => getRemoteHead(DSH_PLUGIN_REPO)),
    fetchText(`${DSH_PLUGIN_RAW}/package.json`),
  ]);
  readTrackedFile = async (relPath) => fetchText(`${TOOLBOX_RAW}/${relPath}`);
}

const dshPkg = JSON.parse(dshPkgText);
const dshVersion = dshPkg.version ?? 'unknown';

console.log(`[upstream] Miliastra-toolbox HEAD: ${toolboxSha.slice(0, 10)}`);
console.log(`[upstream] dsh-plugin-miliastra-toolbox HEAD: ${dshPluginSha.slice(0, 10)} (v${dshVersion})`);

const prevToolbox = prevLock?.upstreams?.find((u) => u.repo === 'duduk233/Miliastra-toolbox');
const prevHashes = prevToolbox?.fileSha256 ?? {};
const newHashes = {};
let hasDrift = false;

for (const item of TRACKED_FILES) {
  const upstreamText = normalizeLf(await readTrackedFile(item.path));
  const upstreamHash = sha256(Buffer.from(upstreamText, 'utf8'));
  newHashes[item.path] = upstreamHash;

  const localPath = join(repoRoot, item.path);
  const localHash = existsSync(localPath)
    ? sha256(Buffer.from(normalizeLf(readFileSync(localPath, 'utf8')), 'utf8'))
    : null;

  if (item.syncMode === 'overwrite') {
    if (localHash !== upstreamHash) {
      hasDrift = true;
      if (doSync) {
        mkdirSync(dirname(localPath), { recursive: true });
        writeFileSync(localPath, upstreamText, 'utf8');
        console.log(`[sync] UPDATED ${item.path}`);
      } else {
        console.log(`[check] DRIFT (auto-syncable): ${item.path}`);
      }
    } else {
      console.log(`[ok] UP-TO-DATE: ${item.path}`);
    }
  } else {
    if (prevHashes[item.path] && prevHashes[item.path] !== upstreamHash) {
      hasDrift = true;
      console.log(
        `[check] UPSTREAM CHANGED (manual merge to keep MCP-first edits): ${item.path}`
      );
    } else if (!prevHashes[item.path]) {
      console.log(`[info] BASELINE RECORDED (track-only): ${item.path}`);
    } else {
      console.log(`[ok] NO UPSTREAM CHANGE: ${item.path}`);
    }
  }
}

const prevDshPlugin = prevLock?.upstreams?.find(
  (u) => u.repo === 'duduk233/dsh-plugin-miliastra-toolbox'
);
if (!doSync) {
  if (!prevDshPlugin) {
    console.log('[info] BASELINE RECORDED (track-only): duduk233/dsh-plugin-miliastra-toolbox');
  } else if (prevDshPlugin.commit !== dshPluginSha || prevDshPlugin.version !== dshVersion) {
    hasDrift = true;
    console.log(
      `[check] UPSTREAM CHANGED: duduk233/dsh-plugin-miliastra-toolbox ` +
        `${String(prevDshPlugin.commit ?? 'unknown').slice(0, 10)} (v${prevDshPlugin.version ?? 'unknown'}) -> ` +
        `${dshPluginSha.slice(0, 10)} (v${dshVersion})`
    );
  } else {
    console.log('[ok] NO UPSTREAM CHANGE: duduk233/dsh-plugin-miliastra-toolbox');
  }
}

if (doSync) {
  const lock = {
    syncedAt: new Date().toISOString(),
    upstreams: [
      {
        repo: 'duduk233/Miliastra-toolbox',
        url: TOOLBOX_REPO,
        commit: toolboxSha,
        fileSha256: newHashes,
        note: 'references/tools.md is synced verbatim; SKILL.md files are track-only to preserve Antigravity MCP-first adaptations.',
      },
      {
        repo: 'duduk233/dsh-plugin-miliastra-toolbox',
        url: DSH_PLUGIN_REPO,
        commit: dshPluginSha,
        version: dshVersion,
        license: dshPkg.license ?? 'MIT',
        note: 'Tracked for tool list / API parity checks.',
      },
    ],
  };
  writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n', 'utf8');
  console.log(`[sync] Wrote ${lockPath}`);
} else if (hasDrift) {
  console.log('\n[check] Drift detected. Run `node scripts/sync-upstream.mjs --sync` to update.');
  process.exitCode = 1;
} else {
  console.log('\n[check] All tracked upstream files are aligned.');
}
