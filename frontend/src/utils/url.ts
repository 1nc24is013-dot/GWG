/**
 * Normalizes a raw website string from the college dataset into a safe http(s) URL.
 */
export function getSafeWebsiteUrl(rawUrl?: string | null): string | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^javascript:/i.test(trimmed) || /^data:/i.test(trimmed)) return null;
  return `https://${trimmed}`;
}
