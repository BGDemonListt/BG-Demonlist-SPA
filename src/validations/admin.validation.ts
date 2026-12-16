import type { TFunction } from 'i18next';
import { z } from 'zod';
import { MAX_DEMON_SKILLSET_TAGS } from '../constants';
import { BulgarianRegion, DemonDifficulty, LevelLength } from '../types';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const REGION_VALUES = Object.values(BulgarianRegion) as [
  BulgarianRegion,
  ...BulgarianRegion[],
];
const DIFFICULTY_VALUES = Object.values(DemonDifficulty) as [
  DemonDifficulty,
  ...DemonDifficulty[],
];
const LENGTH_VALUES = Object.values(LevelLength) as [
  LevelLength,
  ...LevelLength[],
];

export function createAdminRecordSchema(t: TFunction) {
  return z.object({
    playerId: z.string().min(1, t('admin.validation.playerRequired')),
    demonId: z.string().min(1, t('submitRecord.validation.demonRequired')),
    progress: z.coerce
      .number()
      .int()
      .min(1, t('admin.validation.progressRange'))
      .max(100, t('admin.validation.progressRange')),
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
    description: z.string().trim().max(500, t('submitRecord.validation.notesMax')),
  });
}

export function createAdminDemonSchema(t: TFunction) {
  return z
    .object({
      levelId: z.coerce.number().int().positive(t('admin.validation.levelIdPositive')),
      levelTitle: z.string().trim().min(1, t('admin.validation.required')).max(120),
      creatorName: z.string().trim().min(1, t('admin.validation.required')).max(100),
      creatorId: z.coerce.number().int().min(1, t('admin.validation.positiveId')),
      description: z.string().trim().min(1, t('admin.validation.required')).max(2000),
      levelPassword: z.string().trim().max(255),
      youtubeUrl: z
        .string()
        .trim()
        .min(1, t('submitRecord.validation.videoRequired'))
        .refine(isValidHttpUrl, t('submitRecord.validation.invalidUrl')),
      overrideThumbnail: z
        .string()
        .trim()
        .max(2048, t('admin.validation.thumbnailMax'))
        .refine(
          (v) => v === '' || isValidHttpUrl(v),
          t('submitRecord.validation.invalidUrl'),
        ),
      overrideThumbnailEnabled: z.boolean(),
      musicName: z.string().trim().min(1, t('admin.validation.required')).max(120),
      musicId: z.coerce.number().int().min(1, t('admin.validation.positiveId')),
      musicCreatorName: z.string().trim().min(1, t('admin.validation.required')).max(100),
      musicUrl: z
        .string()
        .trim()
        .min(1, t('admin.validation.required'))
        .refine(isValidHttpUrl, t('submitRecord.validation.invalidUrl')),
      requirement: z.coerce.number().int().min(1).max(100),
      position: z.coerce.number().int().min(1, t('admin.validation.positionMin')),
      difficulty: z.enum(DIFFICULTY_VALUES),
      length: z.union([z.enum(LENGTH_VALUES), z.literal('')]),
      durationLabel: z.string().trim().max(64),
      gameVersion: z.union([
        z.literal(''),
        z.coerce.number().int().min(1, t('admin.validation.positiveId')),
      ]),
      skillsetTagIds: z
        .array(z.string())
        .max(MAX_DEMON_SKILLSET_TAGS, t('admin.validation.maxTags')),
    })
    .refine(
      (data) => !data.overrideThumbnailEnabled || data.overrideThumbnail.length > 0,
      {
        path: ['overrideThumbnail'],
        message: t('admin.validation.thumbnailRequiredWhenEnabled'),
      },
    );
}

export function createSkillsetTagSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t('admin.validation.tagNameMin'))
      .max(50, t('admin.validation.tagNameMax')),
  });
}

export function createUnownedPlayerSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t('auth.validation.nameMin'))
      .max(50, t('auth.validation.nameMax')),
    region: z.union([z.enum(REGION_VALUES), z.literal('')]),
  });
}

export type AdminRecordFormValues = z.infer<ReturnType<typeof createAdminRecordSchema>>;
export type AdminDemonFormValues = z.infer<ReturnType<typeof createAdminDemonSchema>>;
export type AdminDemonFormInput = z.input<ReturnType<typeof createAdminDemonSchema>>;
export type SkillsetTagFormValues = z.infer<ReturnType<typeof createSkillsetTagSchema>>;
export type UnownedPlayerFormValues = z.infer<ReturnType<typeof createUnownedPlayerSchema>>;
