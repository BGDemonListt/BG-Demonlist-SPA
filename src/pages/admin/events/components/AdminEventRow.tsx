import { Calendar, Flame, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BadgeIcon from '../../../../components/badge-icon/BadgeIcon';
import type { IBadge, ICommunityEvent, IDemonOption } from '../../../../types';
import { cn } from '../../../../utils';

interface AdminEventRowProps {
  event: ICommunityEvent;
  demon?: IDemonOption;
  badge?: IBadge;
  isBusy: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

function formatEventDate(value: string | null, locale: string): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export function AdminEventRow({
  event,
  demon,
  badge,
  isBusy,
  onEdit,
  onDelete,
}: AdminEventRowProps) {
  const { t, i18n } = useTranslation();
  const isBg = i18n.language.startsWith('bg');
  const primaryTitle = isBg ? event.titleBg : event.titleEn;
  const secondaryTitle = isBg ? event.titleEn : event.titleBg;
  const locale = isBg ? 'bg-BG' : 'en-US';

  return (
    <div className="rounded-xl bg-content-box border border-box-outline/80 px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="flex flex-col gap-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
              event.active
                ? 'bg-green/15 text-green border-green/40'
                : 'bg-box text-text-gray border-box-outline',
            )}
          >
            {event.active ? t('admin.events.active') : t('admin.events.inactive')}
          </span>
          <span className="text-sm sm:text-base font-semibold text-white truncate">
            {primaryTitle}
          </span>
        </div>

        {secondaryTitle && secondaryTitle !== primaryTitle && (
          <p className="text-xs text-text-gray truncate">{secondaryTitle}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-gray">
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={13} className="text-red shrink-0" />
            {formatEventDate(event.startedAt, locale)} →{' '}
            {event.endsAt
              ? formatEventDate(event.endsAt, locale)
              : t('events.status.ongoing')}
          </span>
          {demon && (
            <span className="inline-flex items-center gap-1 text-white/90">
              <Flame size={13} className="text-red shrink-0" />#{demon.position} {demon.name}
            </span>
          )}
          {badge && (
            <span className="inline-flex items-center gap-1.5 text-white/90">
              <BadgeIcon badge={badge} size={14} />
              {badge.name}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={isBusy}
          aria-label={t('admin.actions.edit')}
          onClick={onEdit}
          className="p-2 rounded-lg text-text-gray hover:text-white hover:bg-highlight-box transition-colors cursor-pointer disabled:opacity-50"
        >
          <Pencil size={15} />
        </button>
        <button
          type="button"
          disabled={isBusy}
          aria-label={t('admin.actions.delete')}
          onClick={onDelete}
          className="p-2 rounded-lg text-text-gray hover:text-red hover:bg-box-red transition-colors cursor-pointer disabled:opacity-50"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}

export default AdminEventRow;
