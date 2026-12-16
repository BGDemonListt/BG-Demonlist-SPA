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

export function formatRelativeTime(isoDate: string, locale: string): string {
  const date = new Date(isoDate);
  const diffMs = date.getTime() - Date.now();
  const absSeconds = Math.abs(diffMs) / 1000;

  const rtf = new Intl.RelativeTimeFormat(locale === 'bg' ? 'bg' : 'en', {
    numeric: 'auto',
  });

  if (absSeconds < 60) return rtf.format(Math.round(diffMs / 1000), 'second');
  if (absSeconds < 3600) return rtf.format(Math.round(diffMs / 60000), 'minute');
  if (absSeconds < 86400) return rtf.format(Math.round(diffMs / 3600000), 'hour');
  if (absSeconds < 2592000) return rtf.format(Math.round(diffMs / 86400000), 'day');
  if (absSeconds < 31536000) return rtf.format(Math.round(diffMs / 2592000000), 'month');
  return rtf.format(Math.round(diffMs / 31536000000), 'year');
}
