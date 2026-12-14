import { Info } from 'lucide-react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import { Checkbox, TextArea, TextInput } from '../../components/form-inputs';
import SectionBanner from '../../components/section-banner/SectionBanner';
import { RoutePage } from '../../types';
import DemonSelectDropdown from './components/DemonSelectDropdown';
import FormFieldSection from './components/FormFieldSection';
import { useSubmitRecordForm } from './hooks/useSubmitRecordForm';

export function SubmitRecord() {
  const { t } = useTranslation();
  const { user, demons, isDemonsLoading, isSubmitting, form, onSubmit } =
    useSubmitRecordForm();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form;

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
          <FormFieldSection
            title={t('submitRecord.levelLabel')}
            helpText={t('submitRecord.levelHelp')}
          >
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
          </FormFieldSection>

          <FormFieldSection
            title={t('submitRecord.videoLabel')}
            helpText={t('submitRecord.videoHelp')}
          >
            <TextInput
              type="url"
              placeholder={t('submitRecord.videoPlaceholder')}
              aria-label={t('submitRecord.videoLabel')}
              error={errors.youtubeUrl?.message}
              className="h-[52px]"
              {...register('youtubeUrl')}
            />
          </FormFieldSection>

          <FormFieldSection
            title={t('submitRecord.rawFootageLabel')}
            helpText={t('submitRecord.rawFootageHelp')}
          >
            <TextInput
              type="url"
              placeholder={t('submitRecord.rawFootagePlaceholder')}
              aria-label={t('submitRecord.rawFootageLabel')}
              error={errors.rawFootageUrl?.message}
              className="h-[52px]"
              {...register('rawFootageUrl')}
            />
          </FormFieldSection>

          <FormFieldSection
            title={t('submitRecord.notesLabel')}
            helpText={t('submitRecord.notesHelp')}
          >
            <TextArea
              rows={4}
              placeholder={t('submitRecord.notesPlaceholder')}
              aria-label={t('submitRecord.notesLabel')}
              error={errors.description?.message}
              {...register('description')}
            />
          </FormFieldSection>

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

          <div className="flex justify-center pt-1">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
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
