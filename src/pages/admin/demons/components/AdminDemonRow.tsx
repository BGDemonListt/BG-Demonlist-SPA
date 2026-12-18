import { Image, ImageOff, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../../components/button/Button';
import SkillsetTagPill from '../../../../components/skillset-tag-pill/SkillsetTagPill';
import { buildLevelDetailRoute, type IDemonSummary } from '../../../../types';
import { formatPoints } from '../../../../utils';

interface AdminDemonRowProps {
  demon: IDemonSummary;
  isBusy: boolean;
  onEdit: () => void;
  onToggleThumbnail: () => void;
  onDelete: () => void;
}

export function AdminDemonRow({
  demon,
  isBusy,
  onEdit,
  onToggleThumbnail,
  onDelete,
}: AdminDemonRowProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl bg-content-box border border-box-outline/80 px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
      <div className="min-w-0 flex items-center gap-4">
        <span className="text-red font-bold text-base w-11 shrink-0">
          #{demon.position}
        </span>

        <div className="min-w-0 flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={buildLevelDetailRoute(demon.levelId)}
              className="text-sm sm:text-base font-semibold text-white hover:text-red transition-colors truncate"
            >
              {demon.name}
            </Link>
            <span className="text-xs text-text-gray">· {demon.creator}</span>
            <span className="text-xs text-text-gray">
              · ID {demon.levelId} · {formatPoints(demon.points)} {t('common.pointsShort')}
            </span>
          </div>

          {demon.skillsetTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {demon.skillsetTags.map((tag) => (
                <SkillsetTagPill key={tag.id} name={tag.name} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {demon.overrideThumbnail && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            title={
              demon.overrideThumbnailEnabled
                ? t('admin.demons.disableThumbnail')
                : t('admin.demons.enableThumbnail')
            }
            leftIcon={
              demon.overrideThumbnailEnabled ? (
                <Image size={14} className="text-[#2ecc71]" />
              ) : (
                <ImageOff size={14} />
              )
            }
            onClick={onToggleThumbnail}
          >
            {demon.overrideThumbnailEnabled
              ? t('admin.demons.thumbnailOn')
              : t('admin.demons.thumbnailOff')}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy}
          leftIcon={<Pencil size={14} />}
          onClick={onEdit}
        >
          {t('admin.actions.edit')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isBusy}
          aria-label={t('admin.actions.delete')}
          onClick={onDelete}
          className="text-text-gray hover:text-red"
        >
          <Trash2 size={15} />
        </Button>
      </div>
    </div>
  );
}

export default AdminDemonRow;
