import type { TFunction } from 'i18next';
import { z } from 'zod';
import { BulgarianRegion } from '../types';

const REGION_VALUES = Object.values(BulgarianRegion) as [
  BulgarianRegion,
  ...BulgarianRegion[],
];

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

export type UpdateNameFormValues = z.infer<
  ReturnType<typeof createUpdateNameSchema>
>;
export type UpdateRegionFormValues = z.infer<
  ReturnType<typeof createUpdateRegionSchema>
>;
