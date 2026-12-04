/** Validation numéros Mobile Money Côte d'Ivoire (01, 05, 07). */

export function normalizeCiPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-().]/g, "").trim();
  const match = cleaned.match(/^(?:\+225|225)?(0[157]\d{8})$/);
  return match ? match[1] : null;
}

export function validateCiPhone(raw: string): string | null {
  if (!raw.trim()) return "Numéro Mobile Money requis.";
  if (!normalizeCiPhone(raw)) {
    return "Numéro invalide. Ex : 07 XX XX XX XX (10 chiffres, 01/05/07).";
  }
  return null;
}

export function formatCiPhoneDisplay(raw: string): string {
  const normalized = normalizeCiPhone(raw);
  if (!normalized) return raw;
  return normalized.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4 $5");
}
