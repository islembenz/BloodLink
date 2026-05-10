/**
 * Normalizes an Algerian phone number by ensuring it starts with +213.
 *
 * Rules:
 *  - Strips all spaces, dashes, parentheses
 *  - If it already starts with +213 → leave as is
 *  - If it starts with 213  → prepend +
 *  - If it starts with 0    → replace leading 0 with +213
 *  - Otherwise              → prepend +213
 *
 * Examples:
 *   "0555123456"  → "+213555123456"
 *   "213555123456" → "+213555123456"
 *   "+213555123456" → "+213555123456"
 *   "555123456"   → "+213555123456"
 */
export function normalizeAlgerianPhone(raw?: string): string {
  if (!raw) return '';
  // Remove all spaces, dashes, dots, parentheses
  let phone = raw.replace(/[\s\-().]/g, '');

  if (phone.startsWith('+213')) return phone;
  if (phone.startsWith('213'))  return '+' + phone;
  if (phone.startsWith('00213')) return '+' + phone.slice(2);
  if (phone.startsWith('0'))    return '+213' + phone.slice(1);
  return '+213' + phone;
}
