import type { TFunction } from 'i18next';
import { z } from 'zod';

function isValidImagePathOrUrl(value: string): boolean {
  if (value === '') return true;
  if (value.startsWith('/')) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function createAdminEventSchema(t: TFunction) {
  return z
    .object({
      titleBg: z.string().trim().min(1, t('admin.validation.required')).max(200),
      titleEn: z.string().trim().min(1, t('admin.validation.required')).max(200),
      descriptionBg: z.string().trim().max(20000),
      descriptionEn: z.string().trim().max(20000),
      demonId: z.string(),
      badgeId: z.string(),
      bannerImage: z
        .string()
        .trim()
        .max(2048)
        .refine(isValidImagePathOrUrl, t('admin.validation.imagePathInvalid')),
      badgeImage: z
        .string()
        .trim()
        .max(255)
        .refine(isValidImagePathOrUrl, t('admin.validation.imagePathInvalid')),
      startedAt: z.string().min(1, t('admin.validation.required')),
      endsAt: z.string(),
      ongoing: z.boolean(),
      active: z.boolean(),
    })
    .superRefine((data, ctx) => {
      if (data.ongoing) return;
      if (!data.endsAt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endsAt'],
          message: t('admin.validation.required'),
        });
        return;
      }
      if (new Date(data.endsAt) <= new Date(data.startedAt)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endsAt'],
          message: t('admin.validation.endAfterStart'),
        });
      }
    });
}

export function createAdminBadgeSchema(t: TFunction) {
  return z.object({
    code: z
      .string()
      .trim()
      .min(1, t('admin.validation.required'))
      .max(64)
      .regex(/^[A-Z][A-Z0-9_]*$/, t('admin.validation.badgeCodePattern')),
    name: z.string().trim().min(1, t('admin.validation.required')).max(100),
    description: z.string().trim().max(10000),
    iconPath: z.string().trim().max(255),
    color: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || /^#[0-9a-fA-F]{6}$/.test(v),
        t('admin.validation.badgeColorHex'),
      ),
  });
}

export type AdminEventFormValues = z.infer<ReturnType<typeof createAdminEventSchema>>;
export type AdminBadgeFormValues = z.infer<ReturnType<typeof createAdminBadgeSchema>>;
