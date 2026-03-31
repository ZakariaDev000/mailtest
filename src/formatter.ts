/**
 * CLI output formatting with colors.
 */

// ANSI color codes
const RESET = "\x1b[0m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";

export interface ValidationResult {
  email: string;
  valid: boolean;
  score: number;
  format: { valid: boolean; errors: string[] };
  mx: { hasMx: boolean; records: Array<{ priority: number; exchange: string }>; error?: string } | null;
  disposable: boolean;
  summary: string;
}

export function calculateScore(
  formatValid: boolean,
  hasMx: boolean | null,
  isDisposable: boolean
): number {
  let score = 0;
  if (formatValid) score += 40;
  if (hasMx === true) score += 40;
  else if (hasMx === null) score += 20; // not checked
  if (!isDisposable) score += 20;
  return score;
}

export function formatResult(result: ValidationResult, useJson: boolean): string {
  if (useJson) {
    return JSON.stringify(result, null, 2);
  }

  const lines: string[] = [];
  const scoreColor = result.score >= 80 ? GREEN : result.score >= 50 ? YELLOW : RED;
  const statusIcon = result.valid ? `${GREEN}VALID${RESET}` : `${RED}INVALID${RESET}`;
  const disposableWarn = result.disposable ? `${YELLOW} [DISPOSABLE]${RESET}` : "";

  lines.push(`${BOLD}${result.email}${RESET} ${statusIcon}${disposableWarn}`);
  lines.push(`  Score: ${scoreColor}${result.score}/100${RESET}`);

  // Format check
  if (result.format.valid) {
    lines.push(`  ${GREEN}\u2713${RESET} Format valid`);
  } else {
    for (const err of result.format.errors) {
      lines.push(`  ${RED}\u2717${RESET} ${err}`);
    }
  }

  // MX check
  if (result.mx) {
    if (result.mx.hasMx) {
      lines.push(`  ${GREEN}\u2713${RESET} MX records found (${result.mx.records.length})`);
      for (const rec of result.mx.records.slice(0, 3)) {
        lines.push(`    ${DIM}${rec.priority} ${rec.exchange}${RESET}`);
      }
      if (result.mx.records.length > 3) {
        lines.push(`    ${DIM}... and ${result.mx.records.length - 3} more${RESET}`);
      }
    } else {
      const symbol = result.format.valid ? YELLOW : RED;
      lines.push(`  ${symbol}\u26A0${RESET} No MX records${result.mx.error ? ` (${result.mx.error})` : ""}`);
    }
  }

  // Disposable
  if (result.disposable) {
    lines.push(`  ${YELLOW}\u26A0${RESET} Disposable email domain detected`);
  } else if (result.format.valid) {
    lines.push(`  ${GREEN}\u2713${RESET} Not a disposable domain`);
  }

  return lines.join("\n");
}

export function formatMxOnly(domain: string, mx: { hasMx: boolean; records: Array<{ priority: number; exchange: string }>; error?: string }, useJson: boolean): string {
  if (useJson) {
    return JSON.stringify({ domain, ...mx }, null, 2);
  }

  const lines: string[] = [];
  lines.push(`${BOLD}MX Records for ${CYAN}${domain}${RESET}`);

  if (mx.hasMx) {
    for (const rec of mx.records) {
      lines.push(`  ${GREEN}\u2713${RESET} ${rec.priority}\t${rec.exchange}`);
    }
  } else {
    lines.push(`  ${RED}\u2717${RESET} No MX records found${mx.error ? ` (${mx.error})` : ""}`);
  }

  return lines.join("\n");
}

export function formatBatchSummary(results: ValidationResult[], useJson: boolean): string {
  if (useJson) {
    return JSON.stringify({
      total: results.length,
      valid: results.filter(r => r.valid).length,
      invalid: results.filter(r => !r.valid).length,
      disposable: results.filter(r => r.disposable).length,
      averageScore: Math.round(results.reduce((s, r) => s + r.score, 0) / (results.length || 1)),
      results,
    }, null, 2);
  }

  const valid = results.filter(r => r.valid).length;
  const invalid = results.filter(r => !r.valid).length;
  const disposable = results.filter(r => r.disposable).length;
  const avgScore = Math.round(results.reduce((s, r) => s + r.score, 0) / (results.length || 1));

  const lines: string[] = [];
  lines.push("");
  lines.push(`${BOLD}--- Summary ---${RESET}`);
  lines.push(`  Total:      ${results.length}`);
  lines.push(`  ${GREEN}Valid:      ${valid}${RESET}`);
  lines.push(`  ${RED}Invalid:    ${invalid}${RESET}`);
  lines.push(`  ${YELLOW}Disposable: ${disposable}${RESET}`);
  lines.push(`  Avg Score:  ${avgScore}/100`);

  return lines.join("\n");
}
