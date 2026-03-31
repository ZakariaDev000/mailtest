#!/usr/bin/env node

/**
 * mailtest - Email address validator CLI
 * Validates format, MX records, and disposable domain detection.
 * ZERO external dependencies.
 */

import * as fs from "fs";
import * as path from "path";
import { validateFormat } from "./validator";
import { checkMx } from "./mx-checker";
import { isDisposable } from "./disposable";
import {
  calculateScore,
  formatResult,
  formatMxOnly,
  formatBatchSummary,
  ValidationResult,
} from "./formatter";

const VERSION = "1.0.0";

function printHelp(): void {
  console.log(`
mailtest v${VERSION} - Email address validator

Usage:
  mailtest <email>              Full validation (format + MX + disposable)
  mailtest <email> --quick      Format check only (no DNS)
  mailtest --batch <file>       Validate list of emails from file
  mailtest --mx <domain>        Check MX records for a domain

Options:
  --json        Output as JSON
  --quick       Format check only (skip MX lookup)
  --batch       Read emails from a file (one per line)
  --mx          Check MX records for a domain
  -h, --help    Show this help
  -v, --version Show version

Examples:
  mailtest user@example.com
  mailtest user@example.com --quick --json
  mailtest --batch emails.txt --json
  mailtest --mx gmail.com
`);
}

async function validateEmail(email: string, quick: boolean): Promise<ValidationResult> {
  const format = validateFormat(email);
  let mx = null;
  let disposable = false;

  if (format.valid && !quick) {
    mx = await checkMx(format.domain);
  }

  if (format.valid) {
    disposable = isDisposable(format.domain);
  }

  const hasMx = mx ? mx.hasMx : null;
  const score = calculateScore(format.valid, quick ? null : hasMx, disposable);

  const valid = format.valid && (quick || (hasMx !== false)) && !disposable;

  let summary: string;
  if (!format.valid) {
    summary = "Invalid format";
  } else if (disposable) {
    summary = "Disposable email";
  } else if (mx && !mx.hasMx) {
    summary = "No MX records";
  } else if (quick) {
    summary = "Format valid (MX not checked)";
  } else {
    summary = "Valid email";
  }

  return {
    email,
    valid,
    score,
    format: { valid: format.valid, errors: format.errors },
    mx: mx ? { hasMx: mx.hasMx, records: mx.records, error: mx.error } : null,
    disposable,
    summary,
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    printHelp();
    process.exit(0);
  }

  if (args.includes("-v") || args.includes("--version")) {
    console.log(`mailtest v${VERSION}`);
    process.exit(0);
  }

  const useJson = args.includes("--json");
  const quick = args.includes("--quick");
  const batchIndex = args.indexOf("--batch");
  const mxIndex = args.indexOf("--mx");

  // MX check mode
  if (mxIndex !== -1) {
    const domain = args[mxIndex + 1];
    if (!domain || domain.startsWith("--")) {
      console.error("Error: --mx requires a domain argument");
      process.exit(1);
    }
    const result = await checkMx(domain);
    console.log(formatMxOnly(domain, result, useJson));
    process.exit(result.hasMx ? 0 : 1);
  }

  // Batch mode
  if (batchIndex !== -1) {
    const filePath = args[batchIndex + 1];
    if (!filePath || filePath.startsWith("--")) {
      console.error("Error: --batch requires a file path argument");
      process.exit(1);
    }

    const resolved = path.resolve(filePath);
    if (!fs.existsSync(resolved)) {
      console.error(`Error: File not found: ${resolved}`);
      process.exit(1);
    }

    const content = fs.readFileSync(resolved, "utf-8");
    const emails = content
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));

    if (emails.length === 0) {
      console.error("Error: No emails found in file");
      process.exit(1);
    }

    const results: ValidationResult[] = [];
    for (const email of emails) {
      const result = await validateEmail(email, quick);
      results.push(result);
      if (!useJson) {
        console.log(formatResult(result, false));
        console.log("");
      }
    }

    if (useJson) {
      console.log(formatBatchSummary(results, true));
    } else {
      console.log(formatBatchSummary(results, false));
    }

    const hasInvalid = results.some((r) => !r.valid);
    process.exit(hasInvalid ? 1 : 0);
  }

  // Single email mode
  const email = args.find((a) => !a.startsWith("--"));
  if (!email) {
    console.error("Error: No email address provided");
    printHelp();
    process.exit(1);
  }

  const result = await validateEmail(email, quick);
  console.log(formatResult(result, useJson));
  process.exit(result.valid ? 0 : 1);
}

main().catch((err) => {
  console.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
