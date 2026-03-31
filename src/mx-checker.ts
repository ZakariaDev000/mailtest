/**
 * MX record checker using built-in dns module.
 */

import * as dns from "dns";

export interface MxResult {
  hasMx: boolean;
  records: dns.MxRecord[];
  error?: string;
}

export function checkMx(domain: string, timeoutMs: number = 5000): Promise<MxResult> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve({ hasMx: false, records: [], error: "DNS lookup timed out" });
    }, timeoutMs);

    dns.resolveMx(domain, (err, records) => {
      clearTimeout(timer);
      if (err) {
        resolve({
          hasMx: false,
          records: [],
          error: err.code === "ENOTFOUND" ? "Domain not found" :
                 err.code === "ENODATA" ? "No MX records" :
                 `DNS error: ${err.code}`,
        });
        return;
      }

      const sorted = (records || []).sort((a, b) => a.priority - b.priority);
      resolve({
        hasMx: sorted.length > 0,
        records: sorted,
      });
    });
  });
}

export function checkMxDomain(domain: string, timeoutMs: number = 5000): Promise<MxResult> {
  return checkMx(domain, timeoutMs);
}
