/**
 * Email format validation (simplified RFC 5322).
 */

export interface FormatResult {
  valid: boolean;
  local: string;
  domain: string;
  errors: string[];
}

// Simplified RFC 5322 email regex
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

export function validateFormat(email: string): FormatResult {
  const errors: string[] = [];
  const trimmed = email.trim();

  if (!trimmed) {
    return { valid: false, local: "", domain: "", errors: ["Email is empty"] };
  }

  const atIndex = trimmed.lastIndexOf("@");
  if (atIndex === -1) {
    return { valid: false, local: trimmed, domain: "", errors: ["Missing @ symbol"] };
  }

  const local = trimmed.substring(0, atIndex);
  const domain = trimmed.substring(atIndex + 1);

  if (!local) {
    errors.push("Local part is empty");
  }

  if (!domain) {
    errors.push("Domain is empty");
  }

  if (local.length > 64) {
    errors.push("Local part exceeds 64 characters");
  }

  if (domain.length > 253) {
    errors.push("Domain exceeds 253 characters");
  }

  if (local.startsWith(".") || local.endsWith(".")) {
    errors.push("Local part cannot start or end with a dot");
  }

  if (local.includes("..")) {
    errors.push("Local part cannot have consecutive dots");
  }

  if (!domain.includes(".")) {
    errors.push("Domain must have at least one dot");
  }

  const domainParts = domain.split(".");
  const tld = domainParts[domainParts.length - 1];
  if (tld && tld.length < 2) {
    errors.push("TLD must be at least 2 characters");
  }

  if (tld && /^\d+$/.test(tld)) {
    errors.push("TLD cannot be all numeric");
  }

  if (!EMAIL_REGEX.test(trimmed)) {
    if (errors.length === 0) {
      errors.push("Invalid email format");
    }
  }

  return {
    valid: errors.length === 0,
    local,
    domain,
    errors,
  };
}
