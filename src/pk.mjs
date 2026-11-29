// Pakistan formatting helpers, backed by pakistan-toolkit.
import { formatPKR, formatPhone, parsePhone } from "pakistan-toolkit";

/** Format an amount as "Rs 12,34,567" (lakh/crore grouping). Falls back to plain on bad input. */
export function rs(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return `Rs ${amount ?? 0}`;
  try { return formatPKR(n); } catch { return `Rs ${n}`; }
}

/** Pretty-print a WhatsApp id / E.164 number as 0300-1234567 when it's a valid PK mobile; else return as given. */
export function prettyPhone(waId) {
  const digits = String(waId || "").replace(/@.*$/, "").replace(/\D/g, "");
  if (!digits) return String(waId || "");
  try {
    const p = parsePhone("+" + digits);
    return p?.valid ? p.local : digits;
  } catch { return digits; }
}
