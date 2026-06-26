import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

interface ReporterOptions {
  /** Where to persist the JSON summary (default: test-results/summary.json). */
  outputFile?: string;
}

/**
 * Custom Playwright reporter that produces a concise test-run summary in three
 * forms:
 *
 *  1. a **GitHub Actions job summary** (Markdown written to `$GITHUB_STEP_SUMMARY`)
 *     so each CI run renders a clean results table on its page;
 *  2. a JSON summary file for artifacts / downstream tooling;
 *  3. a one-line console recap.
 *
 * Flaky (passed-on-retry) tests are rolled into the passed bucket — a run that
 * ultimately succeeds is reported as a pass, not flagged as flaky.
 */
export default class GitHubSummaryReporter implements Reporter {
  private readonly outputFile: string;
  private startTime = 0;
  private projects = new Set<string>();
  private passed = 0;
  private failed = 0;
  private skipped = 0;
  private readonly failedTitles: string[] = [];

  constructor(options: ReporterOptions = {}) {
    this.outputFile = options.outputFile ?? 'test-results/summary.json';
  }

  onBegin(_config: FullConfig, suite: Suite): void {
    this.startTime = Date.now();
    for (const projectSuite of suite.suites) {
      if (projectSuite.title) this.projects.add(projectSuite.title);
    }
  }

  onTestEnd(test: TestCase, _result: TestResult): void {
    switch (test.outcome()) {
      case 'expected':
      case 'flaky': // passed on retry → count as a pass
        this.passed += 1;
        break;
      case 'unexpected':
        this.failed += 1;
        this.failedTitles.push(test.titlePath().filter(Boolean).slice(1).join(' › '));
        break;
      case 'skipped':
        this.skipped += 1;
        break;
    }
  }

  onEnd(result: FullResult): void {
    const durationMs = Date.now() - this.startTime;
    const total = this.passed + this.failed + this.skipped;
    const summary = {
      projects: [...this.projects],
      status: result.status,
      total,
      passed: this.passed,
      failed: this.failed,
      skipped: this.skipped,
      durationMs,
      durationFormatted: formatDuration(durationMs),
      failedTests: this.failedTitles,
    };

    this.writeJson(summary);
    this.writeGitHubSummary(summary);
    console.log(
      `\nSummary: ${summary.passed} passed, ${summary.failed} failed, ${summary.skipped} skipped ` +
        `(${summary.durationFormatted})`,
    );
  }

  private writeJson(summary: object): void {
    try {
      fs.mkdirSync(path.dirname(this.outputFile), { recursive: true });
      fs.writeFileSync(this.outputFile, JSON.stringify(summary, null, 2));
    } catch {
      // Reporting must never break the run.
    }
  }

  private writeGitHubSummary(summary: {
    projects: string[];
    status: string;
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    durationFormatted: string;
    failedTests: string[];
  }): void {
    const file = process.env.GITHUB_STEP_SUMMARY;
    if (!file) return; // not running on GitHub Actions

    const ok = summary.failed === 0 && summary.status !== 'failed';
    const statusLabel = ok ? '✅ Passed' : '❌ Failed';
    const projectLabel = summary.projects.filter((p) => p !== 'setup').join(', ') || '—';

    const lines = [
      '## 🛒 Client Dashboard Playwright — Test Summary',
      '',
      `**Projects:** \`${projectLabel}\` &nbsp;·&nbsp; **Status:** ${statusLabel} &nbsp;·&nbsp; **Duration:** ${summary.durationFormatted}`,
      '',
      '| ✅ Passed | ❌ Failed | ⏭️ Skipped | 📋 Total |',
      '| :-: | :-: | :-: | :-: |',
      `| ${summary.passed} | ${summary.failed} | ${summary.skipped} | ${summary.total} |`,
      '',
    ];

    if (summary.failedTests.length > 0) {
      lines.push(
        '<details open>',
        `<summary><b>❌ Failed tests (${summary.failedTests.length})</b></summary>`,
        '',
      );
      for (const title of summary.failedTests) lines.push(`- \`${title}\``);
      lines.push('', '</details>', '');
    }

    if (process.env.GITHUB_SHA) {
      lines.push(
        `<sub>Commit \`${process.env.GITHUB_SHA.slice(0, 7)}\` · Run #${process.env.GITHUB_RUN_NUMBER ?? '—'}</sub>`,
      );
    }

    try {
      fs.appendFileSync(file, lines.join('\n') + '\n');
    } catch {
      // Best-effort.
    }
  }
}

/** Formats a millisecond duration as e.g. `1m 23s` / `4.2s`. */
function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms / 100) / 10}s`;
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms / 60_000) % 60);
  const s = Math.floor((ms / 1000) % 60);
  return [h ? `${h}h` : '', m ? `${m}m` : '', s ? `${s}s` : ''].filter(Boolean).join(' ');
}
