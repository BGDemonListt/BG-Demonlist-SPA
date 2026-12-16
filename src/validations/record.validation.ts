import type { TFunction } from 'i18next';
import { z } from 'zod';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function createSubmitRecordSchema(t: TFunction) {
  return z.object({
    demonId: z.string().min(1, t('submitRecord.validation.demonRequired')),
    youtubeUrl: z
      .string()
      .trim()
      .min(1, t('submitRecord.validation.videoRequired'))
      .max(255, t('submitRecord.validation.urlMax'))
      .refine(isValidHttpUrl, t('submitRecord.validation.invalidUrl')),
    rawFootageUrl: z
      .string()
      .trim()
      .min(1, t('submitRecord.validation.rawFootageRequired'))
      .max(255, t('submitRecord.validation.urlMax'))
      .refine(isValidHttpUrl, t('submitRecord.validation.invalidUrl')),
    description: z
      .string()
      .trim()
      .max(500, t('submitRecord.validation.notesMax')),
    acceptedRules: z.boolean().refine((val) => val === true, {
      message: t('submitRecord.validation.rulesRequired'),
    }),
  });
}

export type SubmitRecordFormValues = z.infer<
  ReturnType<typeof createSubmitRecordSchema>
>;
