import type { TFunction } from 'i18next';
import { z } from 'zod';
import { BulgarianRegion } from '../types';

const REGION_VALUES = Object.values(BulgarianRegion) as [
  BulgarianRegion,
  ...BulgarianRegion[],
];

const utf8ByteLength = (value: string) => new TextEncoder().encode(value).length;

export function createUpdateNameSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t('auth.validation.nameMin'))
      .max(50, t('auth.validation.nameMax')),
  });
}

export function createUpdateRegionSchema(t: TFunction) {
  return z.object({
    region: z.enum(REGION_VALUES, {
      message: t('settings.validation.regionRequired'),
    }),
  });
}

export function createChangePasswordSchema(t: TFunction) {
  return z
    .object({
      currentPassword: z
        .string()
        .min(1, t('settings.validation.currentPasswordRequired')),
      newPassword: z
        .string()
        .min(8, t('settings.validation.newPasswordMin'))
        .refine(
          (val) => utf8ByteLength(val) <= 72,
          t('settings.validation.newPasswordMaxBytes'),
        ),
      confirmPassword: z
        .string()
        .min(1, t('auth.validation.confirmPasswordRequired')),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t('auth.validation.passwordsMismatch'),
      path: ['confirmPassword'],
    });
}

export type UpdateNameFormValues = z.infer<
  ReturnType<typeof createUpdateNameSchema>
>;
export type UpdateRegionFormValues = z.infer<
  ReturnType<typeof createUpdateRegionSchema>
>;
export type ChangePasswordFormValues = z.infer<
  ReturnType<typeof createChangePasswordSchema>
>;
