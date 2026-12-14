import {
  Crown,
  Flame,
  Medal,
  Shield,
  Star,
  Swords,
  Trophy,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import type { IBadge } from '../../../types';

interface ProfileBadgesProps {
  badges: IBadge[];
}

function renderBadgeIcon(icon: IBadge['icon'], color: string) {
  const props = { size: 22, style: { color } };
  switch (icon) {
    case 'crown':
      return <Crown {...props} />;
    case 'flame':
      return <Flame {...props} />;
    case 'trophy':
      return <Trophy {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'star':
      return <Star {...props} />;
    case 'swords':
      return <Swords {...props} />;
    case 'medal':
      return <Medal {...props} />;
  }
}

export function ProfileBadges({ badges }: ProfileBadgesProps) {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-4">
      <SectionBanner title={t('profile.badgesTitle')} as="h2" />

      <Card variant="box" className="px-6 py-7 sm:px-8 sm:py-8">
        {badges.length === 0 ? (
          <p className="text-center text-sm text-text-gray">
            {t('profile.noBadges')}
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7">
            {badges.map((badge) => (
              <div
                key={badge.id}
                tabIndex={0}
                className="group relative flex flex-col items-center gap-2 focus:outline-none"
              >
                {/* Emblem Medallion */}
                <div
                  className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl border-2 bg-content-box flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-focus-visible:scale-110"
                  style={{
                    borderColor: `${badge.color}99`,
                    boxShadow: `0 0 22px ${badge.color}33, inset 0 0 14px ${badge.color}22`,
                  }}
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center border"
                    style={{
                      borderColor: `${badge.color}55`,
                      backgroundColor: `${badge.color}18`,
                    }}
                  >
                    {renderBadgeIcon(badge.icon, badge.color)}
                  </div>
                </div>

                {/* Badge Short Label */}
                <span
                  className="text-[11px] font-bold uppercase tracking-wider text-center max-w-[96px] leading-tight"
                  style={{ color: badge.color }}
                >
                  {badge.name}
                </span>

                {/* Hover / Focus Tooltip */}
                <div
                  role="tooltip"
                  className="pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-150 absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 w-52 rounded-xl bg-dark-bg border border-box-outline px-3.5 py-2.5 text-center shadow-2xl z-30"
                >
                  <p className="text-xs font-semibold text-white">
                    {badge.name}
                  </p>
                  <p className="text-[11px] text-text-gray mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </section>
  );
}

export default ProfileBadges;
