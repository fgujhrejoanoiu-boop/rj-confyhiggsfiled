#!/usr/bin/env node
/**
 * Fail-closed PR Evidence, Diff & Test Report Validator for rj-confyhiggsfiled.
 * Supports:
 *   --pr-body <file>
 *   --diff <file>
 *   --test-report <file>
 * Exits 0 only when all supplied inputs pass every policy rule.
 */

import fs from "node:fs";

const MASTER_TRACKERS = new Set(["1", "2"]);

function parseArgs(argv) {
  const args = { prBody: null, diff: null, testReport: null };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--pr-body" && i + 1 < argv.length) {
      args.prBody = argv[++i];
    } else if (token === "--diff" && i + 1 < argv.length) {
      args.diff = argv[++i];
    } else if (token === "--test-report" && i + 1 < argv.length) {
      args.testReport = argv[++i];
    } else if (token === "--help" || token === "-h") {
      args.help = true;
    } else {
      throw new Error(`Unknown or incomplete argument: ${token}`);
    }
  }
  return args;
}

export function validatePrBody(content) {
  const errors = [];
  if (!content || !content.trim()) {
    return ["PR body is empty."];
  }

  const requiredSections = [
    "## Summary",
    "## Acceptance Evidence",
    "## Negative-Case & Before-Fix Proof",
    "## Exact Commands & Results",
    "## Pre-Merge Checklist",
  ];
  for (const heading of requiredSections) {
    if (!content.includes(heading)) {
      errors.push(`Missing required PR template section: ${heading}`);
    }
  }

  // (a) Unchecked checklist items
  if (/^\s*-\s*\[\s\]\s+/m.test(content)) {
    errors.push("PR checklist contains unchecked item(s) (`- [ ]`). Keep PR in Draft until complete.");
  }

  // (b) Auto-close keywords on master tracker issues #1 or #2
  const autoCloseRe = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)\b/gi;
  let match;
  while ((match = autoCloseRe.exec(content)) !== null) {
    if (MASTER_TRACKERS.has(match[1])) {
      errors.push(
        `Forbidden auto-close keyword '${match[0]}' on master tracker #${match[1]}. Use 'Part of #${match[1]}' instead.`,
      );
    }
  }

  // (c) Negative-case / before-fix proof content
  const negIdx = content.indexOf("## Negative-Case & Before-Fix Proof");
  if (negIdx !== -1) {
    const after = content.slice(negIdx + "## Negative-Case & Before-Fix Proof".length);
    const nextHeading = after.search(/\n##\s+/);
    const sectionBody = (nextHeading === -1 ? after : after.slice(0, nextHeading)).trim();
    if (sectionBody.length < 20 || !/(400|401|403|404|409|422|429|fail|reject|negative|before-fix)/i.test(sectionBody)) {
      errors.push("Negative-Case & Before-Fix Proof section must document concrete negative test cases or failure modes.");
    }
  }

  return errors;
}

export function validateDiff(diffText) {
  const errors = [];
  if (!diffText) {
    return errors;
  }

  let currentFile = "";
  const lines = diffText.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith("+++ b/")) {
      currentFile = line.slice(6).trim();
      continue;
    }
    if (!line.startsWith("+") || line.startsWith("+++")) {
      continue;
    }
    const added = line.slice(1);
    const isTestFile = /(^|\/)(tests?|tests-unit)\/|\.test\.(m?js|ts)$|_test\.py$|test_[^/]+\.py$/.test(currentFile);
    const isDocFile = /\.(md|txt)$/i.test(currentFile) || currentFile.startsWith("docs/");
    const isSelfValidator =
      currentFile === "scripts/ci/verify-pr-evidence.mjs" ||
      currentFile === "scripts/ci/verify-pr-evidence.test.mjs";
    const isWorkflow = currentFile.startsWith(".github/workflows/");
    const isApiHandler =
      currentFile.startsWith("api_server/") ||
      /routes\.py$|route\.(ts|js)$|handler\.(py|ts|js)$/.test(currentFile);

    if (isSelfValidator) {
      continue;
    }

    // (d) Hidden test failures / skips / .only / continue-on-error / TODO
    if (isTestFile) {
      if (/\b(it|test|describe)\.(skip|only)\s*\(|@pytest\.mark\.skip\b|pytest\.skip\s*\(/.test(added)) {
        errors.push(`Forbidden skipped/focused test in ${currentFile}: ${added.trim()}`);
      }
    }
    if (isWorkflow && /^\s*continue-on-error\s*:\s*true\b/i.test(added)) {
      errors.push(`Forbidden 'continue-on-error: true' in workflow ${currentFile}`);
    }
    if (!isDocFile && !isTestFile && /\b(TODO|FIXME)\b/.test(added)) {
      errors.push(`Unresolved TODO/FIXME in added source line (${currentFile}): ${added.trim()}`);
    }

    // (e) Spoofable raw identity/role headers read in API handlers
    if (isApiHandler && !isTestFile && !isDocFile) {
      if (/headers\.get\s*\(\s*["']x-(actor-roles|actor-permissions|roles|principal-id)["']/i.test(added)) {
        errors.push(`Forbidden spoofable identity/role header read in API handler (${currentFile}): ${added.trim()}`);
      }
    }

    // (f) Non-cryptographic placeholder hashes used for security/seals/tokens
    if (!isDocFile && !isTestFile) {
      if (/\bfnv1a\b|0x811c9dc5|hashlib\.md5\s*\(/i.test(added)) {
        errors.push(`Forbidden non-cryptographic placeholder hash in ${currentFile}: ${added.trim()}`);
      }
    }
  }

  return errors;
}

export function validateTestReport(report) {
  const errors = [];
  if (!report || typeof report !== "object") {
    return ["Test report is missing or invalid JSON."];
  }

  const total = Number(report.total ?? (Number(report.passed || 0) + Number(report.failed || 0) + Number(report.skipped || 0)));
  const passed = Number(report.passed ?? 0);
  const failed = Number(report.failed ?? 0);
  const skipped = Number(report.skipped ?? 0);

  if (!Number.isFinite(total) || total <= 0) {
    errors.push(`Test report has 0 executed tests (total=${report.total}).`);
  }
  if (failed > 0) {
    errors.push(`Test report has ${failed} failing test(s).`);
  }
  if (skipped > 0) {
    errors.push(`Test report has ${skipped} skipped test(s).`);
  }
  if (passed !== total) {
    errors.push(`Test report passed count (${passed}) does not match total (${total}).`);
  }
  return errors;
}

export function runCli(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.help) {
    console.log("Usage: node scripts/ci/verify-pr-evidence.mjs [--pr-body <file>] [--diff <file>] [--test-report <file>]");
    return { ok: true, errors: [] };
  }
  if (!args.prBody && !args.diff && !args.testReport) {
    return {
      ok: false,
      errors: ["At least one of --pr-body, --diff, or --test-report must be provided."],
    };
  }

  const errors = [];
  if (args.prBody) {
    if (!fs.existsSync(args.prBody)) {
      errors.push(`PR body file not found: ${args.prBody}`);
    } else {
      errors.push(...validatePrBody(fs.readFileSync(args.prBody, "utf8")));
    }
  }
  if (args.diff) {
    if (!fs.existsSync(args.diff)) {
      errors.push(`Diff file not found: ${args.diff}`);
    } else {
      errors.push(...validateDiff(fs.readFileSync(args.diff, "utf8")));
    }
  }
  if (args.testReport) {
    if (!fs.existsSync(args.testReport)) {
      errors.push(`Test report file not found: ${args.testReport}`);
    } else {
      try {
        const parsed = JSON.parse(fs.readFileSync(args.testReport, "utf8"));
        errors.push(...validateTestReport(parsed));
      } catch (err) {
        errors.push(`Failed to parse test report JSON: ${err.message}`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const result = runCli(process.argv.slice(2));
    if (!result.ok) {
      console.error("PR EVIDENCE GATE FAILED:");
      for (const e of result.errors) {
        console.error(`  - ${e}`);
      }
      process.exit(1);
    }
    console.log("PR EVIDENCE GATE PASSED");
    process.exit(0);
  } catch (err) {
    console.error(`PR EVIDENCE GATE ERROR: ${err.message}`);
    process.exit(1);
  }
}
