import { Pencil, Trash2, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BadgeIcon from '../../../../components/badge-icon/BadgeIcon';
import { BadgeRule, type IBadge } from '../../../../types';

interface AdminBadgeCardProps {
  badge: IBadge;
  isBusy: boolean;
  onManagePlayers: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function AdminBadgeCard({
  badge,
  isBusy,
  onManagePlayers,
  onEdit,
  onDelete,
}: AdminBadgeCardProps) {
  const { t } = useTranslation();
  const isAutomatic = Boolean(badge.rule && badge.rule !== BadgeRule.MANUAL);

  return (
    <div className="rounded-xl bg-content-box border border-box-outline/80 px-4 py-3.5 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 shrink-0">
          <BadgeIcon badge={badge} size={22} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-white truncate">
              {badge.name}
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-box border border-box-outline text-text-gray">
              {badge.code}
            </span>
            {isAutomatic && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-box-red border border-red/40 text-red">
                {t('admin.badges.automatic')}
              </span>
            )}
          </div>
          {badge.description && (
            <p className="mt-1 text-xs text-text-gray line-clamp-2">
              {badge.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {!isAutomatic && (
          <button
            type="button"
            aria-label={t('admin.badges.managePlayersTitle')}
            onClick={onManagePlayers}
            className="p-2 rounded-lg text-text-gray hover:text-white hover:bg-highlight-box transition-colors cursor-pointer"
          >
            <Users size={15} />
          </button>
        )}
        <button
          type="button"
          aria-label={t('admin.actions.edit')}
          onClick={onEdit}
          className="p-2 rounded-lg text-text-gray hover:text-white hover:bg-highlight-box transition-colors cursor-pointer"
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

export default AdminBadgeCard;
