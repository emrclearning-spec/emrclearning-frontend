/**
 * Validates that an external or relative URL uses a safe protocol (http/https or relative /).
 * Prevents javascript:, vbscript:, or data: URI injection in dynamic anchor tags.
 */
export function sanitizeExternalUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}
