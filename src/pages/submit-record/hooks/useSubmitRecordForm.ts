import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { FEATURE_FLAGS } from '../../../constants';
import { useAuth } from '../../../contexts/AuthContext';
import { useFetchDemons } from '../../../hooks/demons/useFetchDemons';
import { useCreateRecord } from '../../../hooks/records/useCreateRecord';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RoutePage } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import {
  createSubmitRecordSchema,
  type SubmitRecordFormValues,
} from '../../../validations';

export function useSubmitRecordForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { emitToast } = useToastNotification();

  const { data: demonsPage, isLoading: isDemonsLoading } = useFetchDemons({
    page: 1,
    pageSize: 200,
  });
  const demons = useMemo(() => demonsPage?.content ?? [], [demonsPage?.content]);
  const createRecord = useCreateRecord();

  const preselectedDemonId = useMemo(() => {
    const raw = searchParams.get('demonId')?.trim();
    if (!raw || demons.length === 0) return '';
    const match = demons.find(
      (d) => d.id === raw || String(d.levelId) === raw,
    );
    return match?.id ?? '';
  }, [searchParams, demons]);

  const form = useForm<SubmitRecordFormValues>({
    resolver: zodResolver(createSubmitRecordSchema(t)),
    defaultValues: {
      demonId: '',
      youtubeUrl: '',
      rawFootageUrl: '',
      description: '',
      acceptedRules: false,
    },
  });

  const { setValue, getValues } = form;

  useEffect(() => {
    if (preselectedDemonId && !getValues('demonId')) {
      setValue('demonId', preselectedDemonId, { shouldValidate: false });
    }
  }, [preselectedDemonId, getValues, setValue]);

  const onSubmit = async (values: SubmitRecordFormValues) => {
    if (!user) return;
    if (!FEATURE_FLAGS.USE_MOCK_API && !user.playerId) {
      emitToast(t('submitRecord.missingPlayerError'), 'error');
      return;
    }

    try {
      await createRecord.mutateAsync({
        playerId: user.playerId ?? user.id,
        demonId: values.demonId,
        progress: 100,
        youtubeUrl: values.youtubeUrl.trim(),
        rawFootageUrl: values.rawFootageUrl.trim() || undefined,
        description: values.description.trim() || undefined,
      });
      emitToast(t('submitRecord.successToast'), 'success');
      navigate(RoutePage.PROFILE_SETTINGS);
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return {
    user,
    demons,
    isDemonsLoading,
    isSubmitting: createRecord.isPending,
    form,
    onSubmit,
  };
}
