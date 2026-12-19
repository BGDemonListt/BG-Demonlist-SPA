import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Checkbox,
  SelectInput,
  TextArea,
  TextInput,
} from '../../../../components/form-inputs';
import { DemonDifficulty, LevelLength } from '../../../../types';
import type { AdminDemonFormInput } from '../../../../validations';

interface DemonMetadataFieldsProps {
  register: UseFormRegister<AdminDemonFormInput>;
  control: Control<AdminDemonFormInput>;
  errors: FieldErrors<AdminDemonFormInput>;
}

const DIFFICULTY_OPTIONS = Object.values(DemonDifficulty).map((val) => ({
  value: val,
  label: val,
}));

const LENGTH_OPTIONS = Object.values(LevelLength).map((val) => ({
  value: val,
  label: val,
}));

export function DemonMetadataFields({
  register,
  control,
  errors,
}: DemonMetadataFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <TextInput
          type="number"
          min={1}
          label={t('admin.demons.creatorIdLabel')}
          error={errors.creatorId?.message}
          {...register('creatorId')}
        />
        <Controller
          name="difficulty"
          control={control}
          render={({ field }) => (
            <SelectInput
              label={t('admin.demons.difficultyLabel')}
              value={field.value}
              onValueChange={field.onChange}
              options={DIFFICULTY_OPTIONS}
            />
          )}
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

      <TextArea rows={2} label={t('admin.demons.descriptionLabel')} error={errors.description?.message} {...register('description')} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <TextInput type="url" label={t('admin.demons.youtubeLabel')} error={errors.youtubeUrl?.message} {...register('youtubeUrl')} />
        <TextInput label={t('admin.demons.passwordLabel')} error={errors.levelPassword?.message} {...register('levelPassword')} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3.5 items-end">
        <TextInput type="url" label={t('admin.demons.overrideThumbnailLabel')} placeholder="https://..." error={errors.overrideThumbnail?.message} {...register('overrideThumbnail')} />
        <div className="pb-2.5">
          <Checkbox id="overrideThumbnailEnabled" label={t('admin.demons.overrideThumbnailEnabledLabel')} {...register('overrideThumbnailEnabled')} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <TextInput label={t('admin.demons.songNameLabel')} error={errors.musicName?.message} {...register('musicName')} />
        <TextInput label={t('admin.demons.songAuthorLabel')} error={errors.musicCreatorName?.message} {...register('musicCreatorName')} />
        <TextInput type="number" min={1} label={t('admin.demons.songIdLabel')} error={errors.musicId?.message} {...register('musicId')} />
      </div>

      <TextInput type="url" label={t('admin.demons.songUrlLabel')} placeholder="https://www.newgrounds.com/audio/listen/..." error={errors.musicUrl?.message} {...register('musicUrl')} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Controller
          name="length"
          control={control}
          render={({ field }) => (
            <SelectInput
              label={t('admin.demons.lengthLabel')}
              placeholder={t('admin.events.noneOption')}
              value={field.value ?? ''}
              onValueChange={field.onChange}
              isClearable
              options={LENGTH_OPTIONS}
            />
          )}
        />
        <TextInput label={t('admin.demons.durationLabel')} placeholder="2m:43s" error={errors.durationLabel?.message} {...register('durationLabel')} />
        <TextInput type="number" min={1} label={t('admin.demons.gameVersionLabel')} placeholder="22" error={errors.gameVersion?.message} {...register('gameVersion')} />
      </div>
    </>
  );
}

export default DemonMetadataFields;
