import { zodResolver } from '@hookform/resolvers/zod';
import { Info } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import { Checkbox, TextArea, TextInput } from '../../components/form-inputs';
import SectionBanner from '../../components/section-banner/SectionBanner';
import { FEATURE_FLAGS } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { useFetchDemons } from '../../hooks/demons/useFetchDemons';
import { useCreateRecord } from '../../hooks/records/useCreateRecord';
import { useToastNotification } from '../../hooks/useToastNotification';
import { RoutePage } from '../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../utils';
import {
  createSubmitRecordSchema,
  type SubmitRecordFormValues,
} from '../../validations';
import DemonSelectDropdown from './components/DemonSelectDropdown';

export function SubmitRecord() {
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

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<SubmitRecordFormValues>({
    resolver: zodResolver(createSubmitRecordSchema(t)),
    defaultValues: {
      demonId: '',
      youtubeUrl: '',
      rawFootageUrl: '',
      description: '',
      acceptedRules: false,
    },
  });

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

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6">
      <SectionBanner title={t('submitRecord.title')} as="h1" />

      {user && !user.playerId && (
        <div className="rounded-xl bg-box-red/70 border border-box-red-outline px-5 py-3.5 flex items-start sm:items-center gap-3 text-sm text-white">
          <Info size={18} className="text-red shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-relaxed">
            {t('submitRecord.unclaimedNotice')}{' '}
            <Link
              to={RoutePage.PROFILE_SETTINGS}
              className="text-red font-semibold hover:underline"
            >
              {t('nav.settings')}
            </Link>
            .
          </p>
        </div>
      )}

      <Card variant="box" className="px-5 py-7 sm:px-10 sm:py-10">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-8 max-w-4xl mx-auto"
        >
          {/* Field 1: Level Selector */}
          <div className="flex flex-col gap-3">
            <div className="text-center flex flex-col gap-1.5">
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                {t('submitRecord.levelLabel')}
              </h2>
              <p className="text-xs sm:text-sm text-text-gray max-w-2xl mx-auto leading-relaxed">
                {t('submitRecord.levelHelp')}
              </p>
            </div>

            <Controller
              name="demonId"
              control={control}
              render={({ field }) => (
                <DemonSelectDropdown
                  demons={demons}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.demonId?.message}
                  isLoading={isDemonsLoading}
                />
              )}
            />
          </div>

          {/* Field 2: Video Proof */}
          <div className="flex flex-col gap-3">
            <div className="text-center flex flex-col gap-1.5">
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                {t('submitRecord.videoLabel')}
              </h2>
              <p className="text-xs sm:text-sm text-text-gray max-w-2xl mx-auto leading-relaxed">
                {t('submitRecord.videoHelp')}
              </p>
            </div>

            <TextInput
              type="url"
              placeholder={t('submitRecord.videoPlaceholder')}
              aria-label={t('submitRecord.videoLabel')}
              error={errors.youtubeUrl?.message}
              className="h-[52px]"
              {...register('youtubeUrl')}
            />
          </div>

          {/* Field 3: Raw Footage */}
          <div className="flex flex-col gap-3">
            <div className="text-center flex flex-col gap-1.5">
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                {t('submitRecord.rawFootageLabel')}
              </h2>
              <p className="text-xs sm:text-sm text-text-gray max-w-2xl mx-auto leading-relaxed">
                {t('submitRecord.rawFootageHelp')}
              </p>
            </div>

            <TextInput
              type="url"
              placeholder={t('submitRecord.rawFootagePlaceholder')}
              aria-label={t('submitRecord.rawFootageLabel')}
              error={errors.rawFootageUrl?.message}
              className="h-[52px]"
              {...register('rawFootageUrl')}
            />
          </div>

          {/* Field 4: Additional Notes */}
          <div className="flex flex-col gap-3">
            <div className="text-center flex flex-col gap-1.5">
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                {t('submitRecord.notesLabel')}
              </h2>
              <p className="text-xs sm:text-sm text-text-gray max-w-2xl mx-auto leading-relaxed">
                {t('submitRecord.notesHelp')}
              </p>
            </div>

            <TextArea
              rows={4}
              placeholder={t('submitRecord.notesPlaceholder')}
              aria-label={t('submitRecord.notesLabel')}
              error={errors.description?.message}
              {...register('description')}
            />
          </div>

          {/* Field 5: Rules Confirmation Checkbox */}
          <div className="pt-1">
            <Checkbox
              id="acceptedRules"
              error={errors.acceptedRules?.message}
              label={
                <span>
                  {t('submitRecord.rulesPrefix')}{' '}
                  <Link
                    to={RoutePage.RULES}
                    className="text-blue-400 hover:underline font-medium"
                  >
                    {t('submitRecord.rulesLinkText')}
                  </Link>{' '}
                  {t('submitRecord.rulesSuffix')}
                </span>
              }
              {...register('acceptedRules')}
            />
          </div>

          {/* Submit CTA */}
          <div className="flex justify-center pt-1">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={createRecord.isPending}
              className="min-w-[200px]"
            >
              {t('submitRecord.submitButton')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default SubmitRecord;
