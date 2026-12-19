import type { TFunction } from 'i18next';
import { z } from 'zod';

export const GUIDELINES_MAX_LENGTH = 100000;

export function createGuidelinesSchema(t: TFunction) {
  const markdown = z.string()
    .max(GUIDELINES_MAX_LENGTH, t('admin.guidelines.tooLong', { count: GUIDELINES_MAX_LENGTH }))
    .refine((value) => value.trim().length > 0, t('admin.validation.required'));
  return z.object({ markdownBg: markdown, markdownEn: markdown });
}
