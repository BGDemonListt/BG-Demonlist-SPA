import { BASE_API_URL, FEATURE_FLAGS } from '../constants';

export function formatPoints(points?: number | null): string {
  if (points === null || points === undefined || Number.isNaN(points)) {
    return '0.00';
  }
  return points.toFixed(2);
}

export function resolveApiFileUrl(filePath?: string | null): string | null {
  if (!filePath) return null;
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  const normalized = filePath.startsWith('/') ? filePath : `/${filePath}`;
  if (FEATURE_FLAGS.USE_MOCK_API || !BASE_API_URL) {
    return normalized;
  }
  return `${BASE_API_URL}/files${normalized}`;
}

export function resolveRegionFlagUrl(flagPath?: string | null): string | null {
  return resolveApiFileUrl(flagPath);
}

export function formatGdGameVersion(
  gameVersion?: number | string | null,
): string {
  if (gameVersion === null || gameVersion === undefined || gameVersion === '') {
    return '—';
  }
  if (typeof gameVersion === 'string') {
    return gameVersion;
  }
  if (!Number.isFinite(gameVersion) || gameVersion <= 0) {
    return '—';
  }
  const major = Math.floor(gameVersion / 10);
  const minor = gameVersion % 10;
  return `${major}.${minor}`;
}
