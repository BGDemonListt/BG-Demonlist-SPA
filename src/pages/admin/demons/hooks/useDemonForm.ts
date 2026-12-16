import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCreateDemon } from '../../../../hooks/demons/useCreateDemon';
import { useLookupGdLevel } from '../../../../hooks/demons/useLookupGdLevel';
import { useUpdateDemon } from '../../../../hooks/demons/useUpdateDemon';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import {
  DemonDifficulty,
  type IDemonDetails,
  type IDemonRequest,
} from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';
import {
  createAdminDemonSchema,
  type AdminDemonFormValues,
} from '../../../../validations';

const NEWGROUNDS_MAX_SONG_ID = 10_000_000;

function resolveGdMusicUrl(
  downloadUrl: string | null | undefined,
  songId: number | null | undefined,
): string | null {
  if (
    downloadUrl &&
    (downloadUrl.startsWith('http://') || downloadUrl.startsWith('https://'))
  ) {
    return downloadUrl;
  }
  if (songId != null && songId > 0 && songId < NEWGROUNDS_MAX_SONG_ID) {
    return `https://www.newgrounds.com/audio/listen/${songId}`;
  }
  return null;
}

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
      length: editingDemon?.length ?? '',
      durationLabel: editingDemon?.durationLabel ?? '',
      gameVersion:
        typeof editingDemon?.gameVersion === 'number'
          ? editingDemon.gameVersion
          : '',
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
      const opts = { shouldValidate: true };
      form.setValue('levelTitle', gd.name || '', opts);
      form.setValue('creatorName', gd.creatorName || '', opts);
      if (gd.creatorPlayerId > 0) {
        form.setValue('creatorId', gd.creatorPlayerId, opts);
      }
      if (gd.description) {
        form.setValue('description', gd.description, opts);
      }
      if (gd.demonDifficulty) form.setValue('difficulty', gd.demonDifficulty, opts);
      if (gd.length) form.setValue('length', gd.length, opts);
      if (gd.gameVersion && gd.gameVersion > 0) {
        form.setValue('gameVersion', gd.gameVersion, opts);
      }
      const songId = gd.song?.id ?? gd.songId;
      if (songId != null && songId > 0) {
        form.setValue('musicId', songId, opts);
      }
      if (gd.song?.title) form.setValue('musicName', gd.song.title, opts);
      if (gd.song?.artist) {
        form.setValue('musicCreatorName', gd.song.artist, opts);
      }
      const musicUrl = resolveGdMusicUrl(gd.song?.downloadUrl, songId);
      if (musicUrl) form.setValue('musicUrl', musicUrl, opts);
      emitToast(t('admin.demons.autofilledToast'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const onSubmit = async (values: AdminDemonFormValues) => {
    const payload: IDemonRequest = {
      ...values,
      levelPassword: values.levelPassword.trim() || null,
      overrideThumbnail: values.overrideThumbnail.trim() || null,
      overrideThumbnailEnabled: Boolean(
        values.overrideThumbnailEnabled && values.overrideThumbnail.trim(),
      ),
      length: values.length || null,
      durationLabel: values.durationLabel.trim() || null,
      gameVersion:
        typeof values.gameVersion === 'number' && values.gameVersion >= 1
          ? values.gameVersion
          : null,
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
