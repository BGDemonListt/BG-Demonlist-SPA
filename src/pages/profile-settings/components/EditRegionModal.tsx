import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import FormErrorWrapper from '../../../components/form-error-wrapper/FormErrorWrapper';
import { TextInput } from '../../../components/form-inputs';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { useUpdateProfile } from '../../../hooks/users/useUpdateProfile';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IPublicUser, IRegion } from '../../../types';
import {
  cn,
  extractApiErrorMessage,
  getRegionDisplayName,
  wasErrorToasted,
} from '../../../utils';
import {
  createUpdateRegionSchema,
  type UpdateRegionFormValues,
} from '../../../validations';

interface EditRegionModalProps {
  user: IPublicUser;
  regions: IRegion[];
  onClose: () => void;
}

export function EditRegionModal({
  user,
  regions,
  onClose,
}: EditRegionModalProps) {
  const { t, i18n } = useTranslation();
  const { emitToast } = useToastNotification();
  const updateProfile = useUpdateProfile();
  const [query, setQuery] = useState('');

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateRegionFormValues>({
    resolver: zodResolver(createUpdateRegionSchema(t)),
    defaultValues: { region: user.region ?? undefined },
  });

  const selected = useWatch({ control, name: 'region' });

  const filteredRegions = regions.filter((region) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const displayName = getRegionDisplayName(region, i18n.language).toLowerCase();
    return displayName.includes(q) || region.name.toLowerCase().includes(q);
  });

  const onSubmit = async (values: UpdateRegionFormValues) => {
    try {
      await updateProfile.mutateAsync({
        userId: user.id,
        data: { region: values.region },
      });
      emitToast(t('settings.regionUpdated'), 'success');
      onClose();
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <TextInput
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('settings.modals.searchRegionPlaceholder')}
        aria-label={t('settings.modals.searchRegionPlaceholder')}
      />

      <FormErrorWrapper error={errors.region?.message}>
        <div className="max-h-[280px] overflow-y-auto rounded-xl border border-box-outline bg-content-box p-1.5 flex flex-col gap-1">
          {filteredRegions.map((region) => {
            const isSelected = selected === region.code;
            return (
              <button
                key={region.code}
                type="button"
                onClick={() =>
                  setValue('region', region.code, { shouldValidate: true })
                }
                className={cn(
                  'w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer text-left',
                  isSelected
                    ? 'bg-box-red text-red'
                    : 'text-white hover:bg-highlight-box',
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <RegionFlag region={region} size="sm" />
                  <span className="truncate">
                    {getRegionDisplayName(region, i18n.language)}
                  </span>
                </span>
                {isSelected && <Check size={16} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      </FormErrorWrapper>

      <div className="flex items-center justify-end gap-3 pt-1">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          {t('settings.cancel')}
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={updateProfile.isPending}
        >
          {t('settings.save')}
        </Button>
      </div>
    </form>
  );
}

export default EditRegionModal;
