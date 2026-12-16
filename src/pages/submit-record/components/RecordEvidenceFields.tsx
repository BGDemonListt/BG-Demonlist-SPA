import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Checkbox, TextArea, TextInput } from '../../../components/form-inputs';
import { RoutePage } from '../../../types';
import type { SubmitRecordFormValues } from '../../../validations';
import FormFieldSection from './FormFieldSection';

interface RecordEvidenceFieldsProps {
  register: UseFormRegister<SubmitRecordFormValues>;
  errors: FieldErrors<SubmitRecordFormValues>;
}

export default function RecordEvidenceFields({ register, errors }: RecordEvidenceFieldsProps) {
  const { t } = useTranslation();
  return (
    <>
      <FormFieldSection title={t('submitRecord.videoLabel')} helpText={t('submitRecord.videoHelp')}>
        <TextInput type="url" placeholder={t('submitRecord.videoPlaceholder')} aria-label={t('submitRecord.videoLabel')}
          error={errors.youtubeUrl?.message} className="h-[52px]" {...register('youtubeUrl')} />
      </FormFieldSection>
      <FormFieldSection title={t('submitRecord.rawFootageLabel')} helpText={t('submitRecord.rawFootageHelp')}>
        <TextInput type="url" placeholder={t('submitRecord.rawFootagePlaceholder')} aria-label={t('submitRecord.rawFootageLabel')}
          error={errors.rawFootageUrl?.message} className="h-[52px]" {...register('rawFootageUrl')} />
      </FormFieldSection>
      <FormFieldSection title={t('submitRecord.notesLabel')} helpText={t('submitRecord.notesHelp')}>
        <TextArea rows={4} placeholder={t('submitRecord.notesPlaceholder')} aria-label={t('submitRecord.notesLabel')}
          error={errors.description?.message} {...register('description')} />
      </FormFieldSection>
      <Checkbox id="acceptedRules" error={errors.acceptedRules?.message} {...register('acceptedRules')}
        label={<span>{t('submitRecord.rulesPrefix')}{' '}
          <Link to={RoutePage.RULES} className="text-blue-400 hover:underline font-medium">{t('submitRecord.rulesLinkText')}</Link>{' '}
          {t('submitRecord.rulesSuffix')}
        </span>} />
    </>
  );
}
