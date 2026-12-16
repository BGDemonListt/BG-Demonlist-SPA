import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Checkbox, SelectInput, TextInput } from '../../../../components/form-inputs';
import { DemonDifficulty } from '../../../../types';
import type { AdminDemonFormInput } from '../../../../validations';

interface DemonMetadataFieldsProps {
  register: UseFormRegister<AdminDemonFormInput>;
  errors: FieldErrors<AdminDemonFormInput>;
}

export function DemonMetadataFields({
  register,
  errors,
}: DemonMetadataFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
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
        <TextInput
          label={t('admin.demons.songAuthorLabel')}
          {...register('musicCreatorName')}
        />
        <TextInput
          label={t('admin.demons.passwordLabel')}
          {...register('levelPassword')}
        />
      </div>
    </>
  );
}

export default DemonMetadataFields;
