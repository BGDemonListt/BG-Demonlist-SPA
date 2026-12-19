import { zodResolver } from '@hookform/resolvers/zod';
import MDEditor from '@uiw/react-md-editor/nohighlight';
import { Download, Upload } from 'lucide-react';
import { useDeferredValue, useRef, useState, type ChangeEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useBeforeUnload, useBlocker } from 'react-router';
import Button from '../button/Button';
import Card from '../card/Card';
import ConfirmModal from '../confirm-modal/ConfirmModal';
import GuidelinesMarkdown from '../guidelines-markdown/GuidelinesMarkdown';
import LanguageSwitcher from '../header/LanguageSwitcher';
import { useUpdateGuidelines } from '../../hooks/guidelines/useUpdateGuidelines';
import { useToastNotification } from '../../hooks/useToastNotification';
import { Locale, type IGuidelines, type IGuidelinesRequest } from '../../types';
import { cn, extractApiErrorMessage, wasErrorToasted } from '../../utils';
import { createGuidelinesSchema, GUIDELINES_MAX_LENGTH } from '../../validations/guidelines.validation';

interface GuidelinesEditorProps {
  guidelines: IGuidelines;
  onClose?: () => void;
  initialView?: 'edit' | 'split' | 'preview';
}

export default function GuidelinesEditor({ guidelines, onClose, initialView = 'edit' }: GuidelinesEditorProps) {
  const { t, i18n } = useTranslation();
  const { emitToast } = useToastNotification();
  const update = useUpdateGuidelines();
  const [language, setLanguage] = useState<Locale>((i18n.resolvedLanguage ?? i18n.language).startsWith('en') ? Locale.EN : Locale.BG);
  const [view, setView] = useState(initialView);
  const [confirmClose, setConfirmClose] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const { control, handleSubmit, setValue, getValues, reset, formState: { errors, isDirty } } = useForm<IGuidelinesRequest>({
    resolver: zodResolver(createGuidelinesSchema(t)),
    defaultValues: { markdownBg: guidelines.markdownBg, markdownEn: guidelines.markdownEn },
  });
  const field = language === Locale.BG ? 'markdownBg' : 'markdownEn';
  const markdown = useWatch({ control, name: field });
  const previewMarkdown = useDeferredValue(markdown);
  const blocker = useBlocker(isDirty);
  useBeforeUnload((event) => {
    if (isDirty) {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  const save = async (values: IGuidelinesRequest) => {
    setSaved(false);
    try {
      const result = await update.mutateAsync(values);
      reset({ markdownBg: result.markdownBg, markdownEn: result.markdownEn });
      setSaved(true);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!/\.(md|markdown)$/i.test(file.name)) {
      emitToast(t('admin.guidelines.invalidFile'), 'error');
      return;
    }
    if (file.size > GUIDELINES_MAX_LENGTH * 4) {
      emitToast(t('admin.guidelines.tooLong', { count: GUIDELINES_MAX_LENGTH }), 'error');
      return;
    }
    try {
      const text = await file.text();
      if (text.length > GUIDELINES_MAX_LENGTH) {
        emitToast(t('admin.guidelines.tooLong', { count: GUIDELINES_MAX_LENGTH }), 'error');
        return;
      }
      setValue(field, text, { shouldDirty: true, shouldValidate: true });
      setSaved(false);
    } catch {
      emitToast(t('admin.guidelines.importFailed'), 'error');
    }
  };

  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([getValues(field)], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `bgdl-guidelines.${language}.md`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <form noValidate onSubmit={handleSubmit(save, (invalid) => {
      setLanguage(invalid.markdownBg ? Locale.BG : Locale.EN);
      setView('edit');
    })} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">{t('admin.guidelines.title')}</h2>
          <p className="mt-1 text-sm text-text-gray">{t('admin.guidelines.subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span role="status" className="text-sm text-text-gray">
            {isDirty ? t('admin.guidelines.unsaved') : saved ? t('admin.guidelines.saved') : ''}
          </span>
          {onClose && (
            <Button size="sm" variant="outline" disabled={update.isPending} onClick={() => {
              if (isDirty) setConfirmClose(true);
              else onClose();
            }}>
              {t('admin.guidelines.backToRules')}
            </Button>
          )}
          <Button type="submit" size="sm" disabled={!isDirty} isLoading={update.isPending}>
            {t('admin.guidelines.publish')}
          </Button>
        </div>
      </div>

      <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <LanguageSwitcher currentLang={language} onChange={setLanguage} />
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" disabled={update.isPending} leftIcon={<Upload size={15} />} onClick={() => fileInput.current?.click()}>
              {t('admin.guidelines.import')}
            </Button>
            <Button size="sm" variant="outline" leftIcon={<Download size={15} />} onClick={exportFile}>
              {t('admin.guidelines.export')}
            </Button>
            <input ref={fileInput} type="file" accept=".md,.markdown,text/markdown" className="hidden" aria-label={t('admin.guidelines.import')} onChange={(event) => void importFile(event)} />
          </div>
        </div>
        <p id="guidelines-help" className="text-sm text-text-gray leading-relaxed">{t('admin.guidelines.help')}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('admin.guidelines.view')}>
          {(['edit', 'split', 'preview'] as const).map((mode) => (
            <Button key={mode} size="sm" variant={view === mode ? 'primary' : 'outline'} aria-pressed={view === mode} onClick={() => setView(mode)}>
              {t(`admin.guidelines.${mode}`)}
            </Button>
          ))}
        </div>
        <div className={cn('grid min-w-0 gap-5', view === 'split' && 'lg:grid-cols-2')}>
          {view !== 'preview' && (
            <div className="guidelines-editor min-w-0" data-color-mode="dark">
              <Controller key={field} control={control} name={field} render={({ field: input }) => (
                <MDEditor value={input.value} onChange={(value) => { input.onChange(value ?? ''); setSaved(false); }}
                  preview="edit" extraCommands={[]} height={480} highlightEnable={false}
                  textareaProps={{
                    'aria-label': t('admin.guidelines.editorLabel', { language: language.toUpperCase() }),
                    'aria-describedby': errors[field] ? 'guidelines-help guidelines-error' : 'guidelines-help',
                    'aria-invalid': Boolean(errors[field]),
                    maxLength: GUIDELINES_MAX_LENGTH,
                    onBlur: input.onBlur,
                  }}
                  disabled={update.isPending}
                />
              )} />
              <p className="mt-2 text-right text-xs text-text-gray">{markdown.length.toLocaleString()} / {GUIDELINES_MAX_LENGTH.toLocaleString()}</p>
            </div>
          )}
          {view !== 'edit' && (
            <div className="min-w-0 max-h-[720px] overflow-y-auto rounded-xl border border-box-outline p-3 sm:p-5" aria-label={t('admin.guidelines.preview')}>
              {previewMarkdown.trim() ? <GuidelinesMarkdown markdown={previewMarkdown} /> : <p className="text-sm text-text-gray">{t('admin.guidelines.emptyPreview')}</p>}
            </div>
          )}
        </div>
        {errors[field] && <p id="guidelines-error" role="alert" className="text-sm text-red">{errors[field]?.message}</p>}
      </Card>

      <ConfirmModal isOpen={blocker.state === 'blocked'} title={t('admin.guidelines.leaveTitle')}
        description={t('admin.guidelines.leaveDescription')} confirmLabel={t('admin.guidelines.leave')}
        onClose={() => blocker.state === 'blocked' && blocker.reset()}
        onConfirm={() => blocker.state === 'blocked' && blocker.proceed()} />
      <ConfirmModal isOpen={confirmClose} title={t('admin.guidelines.leaveTitle')}
        description={t('admin.guidelines.leaveDescription')} confirmLabel={t('admin.guidelines.discard')}
        onClose={() => setConfirmClose(false)} onConfirm={() => onClose?.()} />
    </form>
  );
}
