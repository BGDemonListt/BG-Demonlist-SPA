import { zodResolver } from '@hookform/resolvers/zod';
import { Check, KeyRound, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../components/button/Button';
import FormErrorWrapper from '../../../components/form-error-wrapper/FormErrorWrapper';
import { TextInput } from '../../../components/form-inputs';
import Modal from '../../../components/modal/Modal';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { FEATURE_FLAGS } from '../../../constants';
import { useForgotPassword } from '../../../hooks/auth/useForgotPassword';
import { useUpdateProfile } from '../../../hooks/users/useUpdateProfile';
import { useToastNotification } from '../../../hooks/useToastNotification';
import {
  RoutePage,
  type IPublicUser,
  type IRegion,
} from '../../../types';
import {
  cn,
  extractApiErrorMessage,
  getRegionDisplayName,
  wasErrorToasted,
} from '../../../utils';
import {
  createUpdateNameSchema,
  createUpdateRegionSchema,
  type UpdateNameFormValues,
  type UpdateRegionFormValues,
} from '../../../validations';

export type ActiveSettingsModal = 'name' | 'region' | 'password' | null;

interface ProfileEditModalsProps {
  activeModal: ActiveSettingsModal;
  onClose: () => void;
  user: IPublicUser;
  regions: IRegion[];
}

function EditNameModal({
  user,
  onClose,
}: {
  user: IPublicUser;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateNameFormValues>({
    resolver: zodResolver(createUpdateNameSchema(t)),
    defaultValues: { name: user.name },
  });

  const onSubmit = async (values: UpdateNameFormValues) => {
    try {
      await updateProfile.mutateAsync({
        userId: user.id,
        data: { name: values.name.trim() },
      });
      emitToast(t('settings.nameUpdated'), 'success');
      onClose();
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <TextInput
        label={t('settings.modals.newNameLabel')}
        placeholder={t('auth.placeholders.username')}
        error={errors.name?.message}
        {...register('name')}
      />
      <div className="flex items-center justify-end gap-3">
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

function EditRegionModal({
  user,
  regions,
  onClose,
}: {
  user: IPublicUser;
  regions: IRegion[];
  onClose: () => void;
}) {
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
    return (
      displayName.includes(q) || region.name.toLowerCase().includes(q)
    );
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

function ChangePasswordModal({
  user,
  onClose,
}: {
  user: IPublicUser;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const forgotPassword = useForgotPassword();
  const [sent, setSent] = useState(false);

  const handleSendReset = async () => {
    try {
      await forgotPassword.mutateAsync(user.email);
      setSent(true);
      emitToast(t('auth.forgot.emailSentToast'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3.5 rounded-xl bg-content-box border border-box-outline p-4">
        <div className="w-10 h-10 rounded-lg bg-box-red border border-box-red-outline flex items-center justify-center shrink-0">
          {sent ? (
            <Mail size={18} className="text-red" />
          ) : (
            <KeyRound size={18} className="text-red" />
          )}
        </div>
        <div className="text-sm text-text-gray leading-relaxed">
          {sent ? (
            <p>
              {t('auth.forgot.emailSentDescription', { email: user.email })}
            </p>
          ) : (
            <p>
              {t('settings.modals.passwordDescription', { email: user.email })}
            </p>
          )}
        </div>
      </div>

      {sent && FEATURE_FLAGS.USE_MOCK_API && (
        <Link
          to={`${RoutePage.FORGOTTEN_PASSWORD}?token=mock-reset-token`}
          onClick={onClose}
          className="text-xs font-medium text-red hover:underline text-center"
        >
          {t('auth.forgot.mockPreviewLink')}
        </Link>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          {sent ? t('settings.close') : t('settings.cancel')}
        </Button>
        {!sent && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={forgotPassword.isPending}
            onClick={handleSendReset}
          >
            {t('settings.modals.sendResetLink')}
          </Button>
        )}
      </div>
    </div>
  );
}

export function ProfileEditModals({
  activeModal,
  onClose,
  user,
  regions,
}: ProfileEditModalsProps) {
  const { t } = useTranslation();

  const title =
    activeModal === 'name'
      ? t('settings.modals.editNameTitle')
      : activeModal === 'region'
        ? t('settings.modals.editRegionTitle')
        : activeModal === 'password'
          ? t('settings.modals.changePasswordTitle')
          : undefined;

  return (
    <Modal isOpen={activeModal !== null} onClose={onClose} title={title}>
      {activeModal === 'name' && (
        <EditNameModal user={user} onClose={onClose} />
      )}
      {activeModal === 'region' && (
        <EditRegionModal user={user} regions={regions} onClose={onClose} />
      )}
      {activeModal === 'password' && (
        <ChangePasswordModal user={user} onClose={onClose} />
      )}
    </Modal>
  );
}

export default ProfileEditModals;
