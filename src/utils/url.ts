export function getSafeRedirectPath(
  rawPath: string | null | undefined,
  fallback = '/',
): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback;
  }
  return trimmed;
}
