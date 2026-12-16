import { useTranslation } from 'react-i18next';
import FormErrorWrapper from '../../../../components/form-error-wrapper/FormErrorWrapper';
import SkillsetTagPill from '../../../../components/skillset-tag-pill/SkillsetTagPill';
import { MAX_DEMON_SKILLSET_TAGS } from '../../../../constants';
import type { ISkillsetTag } from '../../../../types';

interface DemonSkillsetPickerProps {
  tags: ISkillsetTag[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
  error?: string;
}

export function DemonSkillsetPicker({
  tags,
  selectedIds,
  onChange,
  error,
}: DemonSkillsetPickerProps) {
  const { t } = useTranslation();

  const toggle = (tagId: string) => {
    if (selectedIds.includes(tagId)) {
      onChange(selectedIds.filter((id) => id !== tagId));
      return;
    }
    if (selectedIds.length >= MAX_DEMON_SKILLSET_TAGS) return;
    onChange([...selectedIds, tagId]);
  };

  return (
    <FormErrorWrapper error={error}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-text-gray">
          <span className="font-medium text-white">
            {t('admin.demons.skillsetLabel')}
          </span>
          <span>
            {selectedIds.length} / {MAX_DEMON_SKILLSET_TAGS}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 rounded-xl bg-content-box border border-box-outline p-3">
          {tags.map((tag) => {
            const isSelected = selectedIds.includes(tag.id);
            const isMaxed =
              !isSelected && selectedIds.length >= MAX_DEMON_SKILLSET_TAGS;
            return (
              <SkillsetTagPill
                key={tag.id}
                name={tag.name}
                active={isSelected}
                interactive={!isMaxed}
                onClick={isMaxed ? undefined : () => toggle(tag.id)}
                className={isMaxed ? 'opacity-35 cursor-not-allowed' : undefined}
              />
            );
          })}
        </div>
      </div>
    </FormErrorWrapper>
  );
}

export default DemonSkillsetPicker;
