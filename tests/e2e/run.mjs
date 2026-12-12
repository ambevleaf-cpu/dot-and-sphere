#!/usr/bin/env node
/**
 * Opaque-box E2E test runner for dot and sphere.
 *
 * Usage:
 *   node tests/e2e/run.mjs                 # --local mode, all tiers (1..4)
 *   node tests/e2e/run.mjs --local --tier=1
 *   node tests/e2e/run.mjs --live
 *   BASE_URL=https://dot-and-sphere.vercel.app node tests/e2e/run.mjs
 *   node tests/e2e/run.mjs --base-url=https://dot-and-sphere.vercel.app --tier=1,3
 *   node tests/e2e/run.mjs --self-test
 */

import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startLocalServer } from './lib/local-server.mjs';
import { CANONICAL_ORIGIN } from './lib/spec.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

const TIER_FILES = {
  1: { label: 'Tier 1 (Features)', file: 'tests/e2e/tiers/tier1-features.test.mjs' },
  2: { label: 'Tier 2 (Boundaries)', file: 'tests/e2e/tiers/tier2-boundaries.test.mjs' },
  3: { label: 'Tier 3 (Combinations)', file: 'tests/e2e/tiers/tier3-combinations.test.mjs' },
  4: { label: 'Tier 4 (Scenarios)', file: 'tests/e2e/tiers/tier4-scenarios.test.mjs' },
};

function stripAnsi(text) {
  return String(text || '')
    .replace(/\u001b\[[0-9;]*m/g, '')
    .replace(/\r\n/g, '\n');
}

function printUsage(stream = process.stdout) {
  stream.write(
    [
      'Usage: node tests/e2e/run.mjs [options]',
      '',
      'Options:',
      '  --local              Run against ephemeral local server (default)',
      '  --live               Run against live URL (defaults to https://dot-and-sphere.vercel.app)',
      '  --base-url=<url>     Target URL override (also reads E2E_BASE_URL / BASE_URL)',
      '  --tier=<1|2|3|4>     Run specific tier(s), e.g. --tier=1 or --tier=1,3 or --tier 2',
      '  --self-test          Run adversarial synthetic fixture self-test suite',
      '  --help               Show this help message',
      '',
    ].join('\n')
  );
}

function parseCliArgs(argv) {
  let explicitLocal = false;
  let explicitLive = false;
  let selfTest = false;
  let cliBaseUrl = '';
  const tierTokens = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      return { help: true };
    }
    if (arg === '--local') {
      explicitLocal = true;
      continue;
    }
    if (arg === '--live') {
      explicitLive = true;
      continue;
    }
    if (arg === '--self-test') {
      selfTest = true;
      continue;
    }
    if (arg.startsWith('--base-url=')) {
      cliBaseUrl = arg.slice('--base-url='.length).trim();
      if (!cliBaseUrl) return { error: '--base-url requires a non-empty URL' };
      continue;
    }
    if (arg === '--base-url') {
      const nextVal = argv[++i];
      if (!nextVal || nextVal.startsWith('--')) return { error: '--base-url requires a URL argument' };
      cliBaseUrl = nextVal.trim();
      continue;
    }
    if (arg.startsWith('--tier=')) {
      tierTokens.push(arg.slice('--tier='.length));
      continue;
    }
    if (arg === '--tier') {
      const nextVal = argv[++i];
      if (!nextVal || nextVal.startsWith('--')) return { error: '--tier requires a tier number (1..4)' };
      tierTokens.push(nextVal);
      continue;
    }
    return { error: `Unknown argument: ${arg}` };
  }

  if (explicitLocal && explicitLive) {
    return { error: 'Cannot specify both --local and --live' };
  }
  if (selfTest && (explicitLocal || explicitLive || cliBaseUrl || tierTokens.length > 0)) {
    return { error: '--self-test cannot be combined with --local, --live, --base-url, or --tier' };
  }

  let tiers = [1, 2, 3, 4];
  if (tierTokens.length > 0) {
    const parsed = [];
    for (const tok of tierTokens) {
      for (const part of tok.split(',')) {
        const clean = part.trim();
        if (!/^[1-4]$/.test(clean)) {
          return { error: `Invalid tier "${clean}". Valid tiers are 1, 2, 3, 4.` };
        }
        const num = Number(clean);
        if (!parsed.includes(num)) parsed.push(num);
      }
    }
    if (parsed.length === 0) {
      return { error: 'No valid tiers specified.' };
    }
    tiers = parsed;
  }

  return {
    help: false,
    explicitLocal,
    explicitLive,
    selfTest,
    cliBaseUrl,
    tiers,
  };
}

export function parseNodeTestSummary(outputText) {
  const clean = stripAnsi(outputText);
  const extract = (key) => {
    const re = new RegExp(`^(?:ℹ|i)?\\s*${key}\\s+(\\d+)\\s*$`, 'gmi');
    let match;
    let last = null;
    while ((match = re.exec(clean)) !== null) {
      last = Number(match[1]);
    }
    return last;
  };
  const todo = extract('todo');
  return {
    tests: extract('tests'),
    pass: extract('pass'),
    fail: extract('fail'),
    skipped: extract('skipped'),
    cancelled: extract('cancelled'),
    todo,
  };
}

export function evaluateTestResult(res) {
  const c = res?.counts || res || {};
  const hasTestsCount = c.tests !== null && c.tests !== undefined;
  const tests = c.tests ?? 0;
  const pass = c.pass ?? 0;
  const fail = c.fail ?? (res?.exitCode === 0 ? 0 : 1);
  const skipped = c.skipped ?? 0;
  const cancelled = c.cancelled ?? 0;
  const todo = c.todo ?? 0;
  const ok =
    res?.exitCode === 0 &&
    hasTestsCount &&
    tests > 0 &&
    pass === tests &&
    fail === 0 &&
    skipped === 0 &&
    cancelled === 0 &&
    todo === 0;
  return {
    ok,
    exitCode: res?.exitCode ?? 1,
    tests,
    pass,
    fail,
    skipped,
    cancelled,
    todo,
  };
}

export function evaluateSuiteResults(results) {
  const evaluated = (results || []).map((r) => ({
    ...r,
    eval: evaluateTestResult(r),
  }));
  let totalTests = 0;
  let totalPass = 0;
  let totalFail = 0;
  let totalSkipped = 0;
  let totalCancelled = 0;
  let totalTodo = 0;
  let anyInvalid = false;

  for (const item of evaluated) {
    const e = item.eval;
    totalTests += e.tests;
    totalPass += e.pass;
    totalFail += e.fail;
    totalSkipped += e.skipped;
    totalCancelled += e.cancelled;
    totalTodo += e.todo;
    if (!e.ok) anyInvalid = true;
  }

  const ok =
    evaluated.length > 0 &&
    !anyInvalid &&
    totalTests > 0 &&
    totalPass === totalTests &&
    totalFail === 0 &&
    totalSkipped === 0 &&
    totalCancelled === 0 &&
    totalTodo === 0;

  return {
    ok,
    totalTests,
    totalPass,
    totalFail,
    totalSkipped,
    totalCancelled,
    totalTodo,
    anyInvalid,
    evaluated,
  };
}

function runNodeTestFile(relFile, extraEnv = {}, { stripResendKey = false } = {}) {
  return new Promise((resolve) => {
    const childEnv = { ...process.env, ...extraEnv };
    if (stripResendKey) {
      delete childEnv.RESEND_API_KEY;
    }
    const child = spawn(process.execPath, ['--test', '--test-reporter=spec', relFile], {
      cwd: ROOT_DIR,
      env: childEnv,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdoutBuf = '';
    let stderrBuf = '';

    child.stdout.on('data', (chunk) => {
      const text = chunk.toString('utf8');
      stdoutBuf += text;
      process.stdout.write(text);
    });
    child.stderr.on('data', (chunk) => {
      const text = chunk.toString('utf8');
      stderrBuf += text;
      process.stderr.write(text);
    });

    child.on('error', (err) => {
      const todo = 0;
      resolve({
        exitCode: 1,
        stdout: stdoutBuf,
        stderr: `${stderrBuf}\n${err?.message || err}`,
        counts: { tests: 0, pass: 0, fail: 1, skipped: 0, cancelled: 0, todo },
      });
    });

    child.on('close', (code) => {
      const counts = parseNodeTestSummary(stdoutBuf);
      resolve({
        exitCode: code ?? 1,
        stdout: stdoutBuf,
        stderr: stderrBuf,
        counts,
      });
    });
  });
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help) {
    printUsage(process.stdout);
    process.exitCode = 0;
    return;
  }
  if (args.error) {
    process.stderr.write(`Error: ${args.error}\n\n`);
    printUsage(process.stderr);
    process.exitCode = 2;
    return;
  }

  // Self-test mode: run adversarial synthetic fixture suite without starting repo server
  if (args.selfTest) {
    process.stdout.write('=== Running E2E Self-Test Suite (tests/e2e/self-test.mjs) ===\n');
    const res = await runNodeTestFile('tests/e2e/self-test.mjs', {}, { stripResendKey: true });
    const ev = evaluateTestResult(res);
    const extra = [
      ev.cancelled ? `${ev.cancelled} cancelled` : '',
      ev.todo ? `${ev.todo} todo` : '',
    ]
      .filter(Boolean)
      .join(', ');
    process.stdout.write(
      `\nSelf-Test Summary: ${ev.pass}/${ev.tests} passed, ${ev.fail} failed, ${ev.skipped} skipped${extra ? `, ${extra}` : ''}\n`
    );
    if (!ev.ok && ev.fail === 0) {
      process.stderr.write(
        `Self-Test Integrity Failure: tests=${ev.tests}, pass=${ev.pass}, skipped=${ev.skipped}, cancelled=${ev.cancelled}, todo=${ev.todo}, exit=${ev.exitCode}\n`
      );
    }
    process.exitCode = ev.ok ? 0 : 1;
    return;
  }

  const rawEnvBase = process.env.E2E_BASE_URL || process.env.BASE_URL || '';
  const isLoopbackUrl = (u) =>
    Boolean(u && /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(?:\/|$)/i.test(u));

  if (args.explicitLocal && args.cliBaseUrl && !isLoopbackUrl(args.cliBaseUrl)) {
    process.stderr.write('Error: --local cannot be combined with a non-loopback --base-url.\n\n');
    printUsage(process.stderr);
    process.exitCode = 2;
    return;
  }

  const envBase = args.explicitLocal
    ? args.cliBaseUrl || (isLoopbackUrl(rawEnvBase) ? rawEnvBase : '')
    : args.cliBaseUrl || rawEnvBase;
  const isLoopback = isLoopbackUrl(envBase);

  let mode;
  if (args.explicitLive) {
    mode = 'live';
  } else if (args.explicitLocal) {
    mode = 'local';
  } else if (envBase && !isLoopback) {
    mode = 'live';
  } else {
    mode = 'local';
  }

  let targetBaseUrl = envBase;
  if (mode === 'live' && !targetBaseUrl) {
    targetBaseUrl = CANONICAL_ORIGIN;
  }

  let sharedServer = null;
  let cleaningUp = false;

  const cleanupServer = async () => {
    if (cleaningUp || !sharedServer) return;
    cleaningUp = true;
    const srv = sharedServer;
    sharedServer = null;
    await srv.close().catch(() => {});
  };

  const onSignal = async (sig) => {
    await cleanupServer();
    process.exit(sig === 'SIGINT' ? 130 : 143);
  };

  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  const results = [];

  try {
    if (mode === 'local' && !targetBaseUrl) {
      sharedServer = await startLocalServer({ rootDir: ROOT_DIR, resendMode: 'unset' });
      targetBaseUrl = sharedServer.origin;
    }

    process.stdout.write(`=== dot and sphere E2E Suite | mode=${mode} | target=${targetBaseUrl} | tiers=${args.tiers.join(',')} ===\n`);

    for (const tierNum of args.tiers) {
      const meta = TIER_FILES[tierNum];
      process.stdout.write(`\n--- Running ${meta.label} (${meta.file}) ---\n`);
      const res = await runNodeTestFile(
        meta.file,
        {
          E2E_MODE: mode,
          E2E_BASE_URL: targetBaseUrl,
          BASE_URL: targetBaseUrl,
        },
        { stripResendKey: true }
      );
      const ev = evaluateTestResult(res);
      results.push({
        tier: tierNum,
        label: meta.label,
        exitCode: res.exitCode,
        counts: res.counts,
        ...ev,
      });
    }
  } finally {
    process.removeListener('SIGINT', onSignal);
    process.removeListener('SIGTERM', onSignal);
    await cleanupServer();
  }

  const summary = evaluateSuiteResults(results);

  process.stdout.write('\n==================== E2E SUMMARY ====================\n');
  for (const r of summary.evaluated) {
    const e = r.eval;
    const extras = [
      e.cancelled ? `${e.cancelled} cancelled` : '',
      e.todo ? `${e.todo} todo` : '',
    ]
      .filter(Boolean)
      .join(', ');
    process.stdout.write(
      `${r.label}: ${e.pass}/${e.tests} passed, ${e.fail} failed, ${e.skipped} skipped${extras ? `, ${extras}` : ''} (exit ${e.exitCode})\n`
    );
  }
  const totalExtras = [
    summary.totalCancelled ? `${summary.totalCancelled} cancelled` : '',
    summary.totalTodo ? `${summary.totalTodo} todo` : '',
  ]
    .filter(Boolean)
    .join(', ');
  process.stdout.write(
    `Total: ${summary.totalPass}/${summary.totalTests} passed, ${summary.totalFail} failed, ${summary.totalSkipped} skipped${totalExtras ? `, ${totalExtras}` : ''}\n`
  );
  process.stdout.write('=====================================================\n');

  if (!summary.ok && summary.totalFail === 0) {
    process.stderr.write(
      `E2E Runner Integrity Failure: tests=${summary.totalTests}, pass=${summary.totalPass}, skipped=${summary.totalSkipped}, cancelled=${summary.totalCancelled}, todo=${summary.totalTodo}, anyInvalid=${summary.anyInvalid}\n`
    );
  }

  process.exitCode = summary.ok ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    process.stderr.write(`Fatal runner error: ${err?.stack || err}\n`);
    process.exitCode = 1;
  });
}
