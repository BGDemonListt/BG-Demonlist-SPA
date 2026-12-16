import type { TFunction } from 'i18next';
import { z } from 'zod';

export function createAdminEventSchema(t: TFunction) {
  return z
    .object({
      titleBg: z.string().trim().min(1, t('admin.validation.required')).max(200),
      titleEn: z.string().trim().min(1, t('admin.validation.required')).max(200),
      descriptionBg: z.string().trim().max(20000),
      descriptionEn: z.string().trim().max(20000),
      demonId: z.string(),
      badgeId: z.string(),
      startedAt: z.string().min(1, t('admin.validation.required')),
      endsAt: z.string().min(1, t('admin.validation.required')),
      active: z.boolean(),
    })
    .refine((data) => new Date(data.endsAt) > new Date(data.startedAt), {
      path: ['endsAt'],
      message: t('admin.validation.endAfterStart'),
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
