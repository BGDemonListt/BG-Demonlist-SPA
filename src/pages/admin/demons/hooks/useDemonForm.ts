import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCreateDemon } from '../../../../hooks/demons/useCreateDemon';
import { useLookupGdLevel } from '../../../../hooks/demons/useLookupGdLevel';
import { useUpdateDemon } from '../../../../hooks/demons/useUpdateDemon';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import {
  DemonDifficulty,
  LevelLength,
  type IDemonDetails,
} from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';
import {
  createAdminDemonSchema,
  type AdminDemonFormValues,
} from '../../../../validations';

export function useDemonForm(
  editingDemon: IDemonDetails | null,
  onSuccessClose: () => void,
) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const lookupGd = useLookupGdLevel();
  const createDemon = useCreateDemon();
  const updateDemon = useUpdateDemon();

  const form = useForm({
    resolver: zodResolver(createAdminDemonSchema(t)),
    defaultValues: {
      levelId: editingDemon?.levelId ?? 0,
      levelTitle: editingDemon?.levelTitle ?? '',
      creatorName: editingDemon?.creatorName ?? '',
      creatorId: editingDemon?.creatorId ?? 0,
      description: editingDemon?.description ?? '',
      levelPassword: editingDemon?.levelPassword ?? '',
      youtubeUrl: editingDemon?.youtubeUrl ?? '',
      overrideThumbnail: editingDemon?.overrideThumbnail ?? '',
      overrideThumbnailEnabled: Boolean(editingDemon?.overrideThumbnailEnabled),
      musicName: editingDemon?.musicName ?? '',
      musicId: editingDemon?.musicId ?? 0,
      musicCreatorName: editingDemon?.musicCreatorName ?? '',
      musicUrl: editingDemon?.musicUrl ?? '',
      requirement: editingDemon?.requirement ?? 100,
      position: editingDemon?.position ?? 1,
      difficulty: editingDemon?.difficulty ?? DemonDifficulty.EXTREME,
      length: editingDemon?.length ?? LevelLength.LONG,
      durationLabel: editingDemon?.durationLabel ?? '',
      gameVersion:
        typeof editingDemon?.gameVersion === 'number'
          ? editingDemon.gameVersion
          : 22,
      skillsetTagIds: editingDemon?.skillsetTags.map((tag) => tag.id) ?? [],
    },
  });

  const handleGdLookup = async () => {
    const rawId = String(form.getValues('levelId') || '').trim();
    if (!rawId || rawId === '0') {
      emitToast(t('admin.validation.levelIdPositive'), 'error');
      return;
    }
    try {
      const gd = await lookupGd.mutateAsync(rawId);
      form.setValue('levelTitle', gd.name || '');
      form.setValue('creatorName', gd.creatorName || '');
      form.setValue('creatorId', gd.creatorPlayerId || 0);
      form.setValue('description', gd.description || '');
      if (gd.demonDifficulty) form.setValue('difficulty', gd.demonDifficulty);
      if (gd.length) form.setValue('length', gd.length);
      if (gd.gameVersion) form.setValue('gameVersion', gd.gameVersion);
      if (gd.song?.name) form.setValue('musicName', gd.song.name);
      if (gd.song?.id ?? gd.songId) {
        form.setValue('musicId', gd.song?.id ?? gd.songId ?? 0);
      }
      if (gd.song?.authorName) {
        form.setValue('musicCreatorName', gd.song.authorName);
      }
      if (gd.song?.downloadUrl) form.setValue('musicUrl', gd.song.downloadUrl);
      emitToast(t('admin.demons.autofilledToast'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const onSubmit = async (values: AdminDemonFormValues) => {
    const payload = {
      ...values,
      levelPassword: values.levelPassword.trim() || null,
      overrideThumbnail: values.overrideThumbnail.trim() || null,
      overrideThumbnailEnabled: Boolean(
        values.overrideThumbnailEnabled && values.overrideThumbnail.trim(),
      ),
      gameVersion:
        values.gameVersion && values.gameVersion >= 1 ? values.gameVersion : null,
    };
    try {
      if (editingDemon) {
        await updateDemon.mutateAsync({
          levelId: editingDemon.levelId,
          data: payload,
        });
        emitToast(t('admin.demons.updatedToast'), 'success');
      } else {
        await createDemon.mutateAsync(payload);
        emitToast(t('admin.demons.createdToast'), 'success');
      }
      onSuccessClose();
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return {
    form,
    isLookingUp: lookupGd.isPending,
    isSaving: createDemon.isPending || updateDemon.isPending,
    handleGdLookup,
    onSubmit,
  };
}
