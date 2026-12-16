import { Crown, Flame, Medal, Shield, Star, Swords, Trophy } from 'lucide-react';
import { useState } from 'react';
import type { IBadge } from '../../types';
import { resolveApiFileUrl } from '../../utils';

const icons = { crown: Crown, flame: Flame, medal: Medal, shield: Shield, star: Star, swords: Swords, trophy: Trophy };

export default function BadgeIcon({ badge, size = 20 }: { badge: IBadge; size?: number }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = resolveApiFileUrl(badge.iconPath);
  const Icon = badge.icon ? icons[badge.icon] : Medal;
  if (url && url !== failedUrl) {
    return <img src={url} alt={badge.name} width={size} height={size}
      className="object-contain" onError={() => setFailedUrl(url)} />;
  }
  return <Icon size={size} style={{ color: badge.color ?? undefined }} aria-label={badge.name} />;
}
