import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import Skeleton from '../../../components/skeleton/Skeleton';
import SkillsetTagPill from '../../../components/skillset-tag-pill/SkillsetTagPill';
import type { ISkillsetTag } from '../../../types';

interface SkillsetFilterDrawerProps {
  tags: ISkillsetTag[];
  selectedTagIds: string[];
  isLoading: boolean;
  onToggleTag: (tagId: string) => void;
  onClearTags: () => void;
}

export function SkillsetFilterDrawer({
  tags,
  selectedTagIds,
  isLoading,
  onToggleTag,
  onClearTags,
}: SkillsetFilterDrawerProps) {
  const { t } = useTranslation();

  return (
    <Card variant="box" className="p-4 sm:p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-gray">
          {t('demonList.filterBySkillset')}
          {selectedTagIds.length > 0 && (
            <span className="ml-2 text-red">({selectedTagIds.length})</span>
          )}
        </span>

        {selectedTagIds.length > 0 && (
          <button
            type="button"
            onClick={onClearTags}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-gray hover:text-red transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>{t('demonList.clearFilters')}</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 10 }).map((_, idx) => (
            <Skeleton key={idx} className="h-8 w-24 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id);
            return (
              <SkillsetTagPill
                key={tag.id}
                name={tag.name}
                interactive
                active={isSelected}
                onClick={() => onToggleTag(tag.id)}
              />
            );
          })}
        </div>
      )}
    </Card>
  );
}

export default SkillsetFilterDrawer;
