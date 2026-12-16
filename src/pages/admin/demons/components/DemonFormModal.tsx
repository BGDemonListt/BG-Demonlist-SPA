import { Sparkles } from 'lucide-react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import { Checkbox, SelectInput, TextInput } from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import { useFetchSkillsetTags } from '../../../../hooks/demons/useFetchSkillsetTags';
import { DemonDifficulty, type IDemonDetails } from '../../../../types';
import { useDemonForm } from '../hooks/useDemonForm';
import DemonSkillsetPicker from './DemonSkillsetPicker';

interface DemonFormModalProps {
  isOpen: boolean;
  editingDemon: IDemonDetails | null;
  onClose: () => void;
}

export function DemonFormModal({
  isOpen,
  editingDemon,
  onClose,
}: DemonFormModalProps) {
  const { t } = useTranslation();
  const { data: tags = [] } = useFetchSkillsetTags();
  const { form, isLookingUp, isSaving, handleGdLookup, onSubmit } =
    useDemonForm(editingDemon, onClose);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingDemon
          ? t('admin.demons.editTitle')
          : t('admin.demons.createTitle')
      }
      size="xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
          <TextInput
            type="number"
            label={t('levelDetail.info.levelId')}
            disabled={Boolean(editingDemon)}
            error={errors.levelId?.message}
            {...register('levelId')}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isLookingUp}
            leftIcon={<Sparkles size={14} />}
            onClick={() => void handleGdLookup()}
            className="h-[44px]"
          >
            {t('admin.demons.autofillButton')}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <TextInput
            label={t('admin.demons.titleLabel')}
            error={errors.levelTitle?.message}
            {...register('levelTitle')}
          />
          <TextInput
            label={t('admin.demons.creatorLabel')}
            error={errors.creatorName?.message}
            {...register('creatorName')}
          />
          <TextInput
            type="number"
            min={1}
            label={t('admin.demons.positionLabel')}
            error={errors.position?.message}
            {...register('position')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <TextInput
            type="url"
            label={t('admin.demons.youtubeLabel')}
            error={errors.youtubeUrl?.message}
            {...register('youtubeUrl')}
          />
          <SelectInput
            label={t('admin.demons.difficultyLabel')}
            options={Object.values(DemonDifficulty).map((val) => ({
              value: val,
              label: val,
            }))}
            {...register('difficulty')}
          />
          <TextInput
            type="number"
            min={1}
            max={100}
            label={t('admin.demons.requirementLabel')}
            error={errors.requirement?.message}
            {...register('requirement')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3.5 items-end">
          <TextInput
            type="url"
            label={t('admin.demons.overrideThumbnailLabel')}
            placeholder="https://..."
            error={errors.overrideThumbnail?.message}
            {...register('overrideThumbnail')}
          />
          <div className="pb-2.5">
            <Checkbox
              id="overrideThumbnailEnabled"
              label={t('admin.demons.overrideThumbnailEnabledLabel')}
              {...register('overrideThumbnailEnabled')}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <TextInput label={t('admin.demons.songNameLabel')} {...register('musicName')} />
          <TextInput label={t('admin.demons.songAuthorLabel')} {...register('musicCreatorName')} />
          <TextInput label={t('admin.demons.passwordLabel')} {...register('levelPassword')} />
        </div>

        <Controller
          name="skillsetTagIds"
          control={control}
          render={({ field }) => (
            <DemonSkillsetPicker
              tags={tags}
              selectedIds={field.value}
              onChange={field.onChange}
              error={errors.skillsetTagIds?.message}
            />
          )}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t('settings.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSaving}>
            {t('settings.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default DemonFormModal;
