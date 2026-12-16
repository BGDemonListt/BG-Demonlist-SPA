import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import BadgeIcon from '../../../components/badge-icon/BadgeIcon';
import Card from '../../../components/card/Card';
import { useEventStatus } from '../hooks/useEventStatus';
import { buildLevelDetailRoute, type IBadge, type ICommunityEvent, type IDemonOption } from '../../../types';

interface EventCardProps {
  event: ICommunityEvent;
  demon?: IDemonOption;
  badge?: IBadge;
}

export default function EventCard({ event, demon, badge }: EventCardProps) {
  const { t, i18n } = useTranslation();
  const isBulgarian = i18n.language.startsWith('bg');
  const title = isBulgarian ? event.titleBg || event.titleEn : event.titleEn || event.titleBg;
  const description = isBulgarian ? event.descriptionBg || event.descriptionEn : event.descriptionEn || event.descriptionBg;
  const status = useEventStatus(event);
  const formatDate = (value: string) => new Date(value).toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <Card variant="box" className="p-6 flex flex-col gap-4">
      <span className="text-xs font-semibold text-red">{t(`events.status.${status}`)}</span>
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      {description && <p className="text-sm text-text-gray whitespace-pre-wrap break-words">{description}</p>}
      <p className="text-xs text-text-gray">{formatDate(event.startedAt)} - {formatDate(event.endsAt)}</p>
      {demon && <Link to={buildLevelDetailRoute(demon.levelId)} className="text-red hover:underline">
        #{demon.position} {demon.name}
      </Link>}
      {badge && <div className="flex items-center gap-2 text-sm text-text-gray">
        <BadgeIcon badge={badge} /><span>{badge.name}</span>
      </div>}
    </Card>
  );
}
