import { Check, Copy, ExternalLink, VideoOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IDemonDetails } from '../../../types';
import { getYouTubeEmbedUrl } from '../../../utils';

interface LevelMediaAndInfoProps {
  demon: IDemonDetails;
}

export function LevelMediaAndInfo({ demon }: LevelMediaAndInfoProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const embedUrl = getYouTubeEmbedUrl(demon.youtubeUrl);

  const handleCopyLevelId = async () => {
    try {
      await navigator.clipboard.writeText(String(demon.levelId));
      setCopied(true);
      emitToast(
        t('levelDetail.copiedId', { id: demon.levelId }),
        'success',
      );
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      emitToast(t('levelDetail.copyFailed'), 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(380px,500px)_1fr] gap-5 items-stretch">
      {/* YouTube Embed */}
      <Card
        variant="box"
        className="overflow-hidden aspect-video lg:aspect-auto lg:min-h-[278px] flex items-center justify-center bg-black"
      >
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={`${demon.levelTitle} verification video`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-text-gray p-6 text-center">
            <VideoOff size={32} />
            <span className="text-sm">{t('levelDetail.noVideo')}</span>
          </div>
        )}
      </Card>

      {/* 2x2 Metadata Grid matching Figma */}
      <Card
        variant="box"
        className="p-6 sm:p-8 flex items-center justify-center"
      >
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Level ID with click-to-copy */}
          <div className="rounded-xl bg-content-box px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-base sm:text-lg font-medium text-white leading-7">
                {t('levelDetail.info.levelId')}
              </p>
              <p className="text-sm font-light text-text-gray leading-5">
                {demon.levelId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyLevelId}
              aria-label={t('levelDetail.info.copyId')}
              title={t('levelDetail.info.copyId')}
              className="p-2 rounded-lg bg-box border border-box-outline text-text-gray hover:text-white hover:border-red transition-colors cursor-pointer shrink-0"
            >
              {copied ? (
                <Check size={16} className="text-status-accepted-text" />
              ) : (
                <Copy size={16} />
              )}
            </button>
          </div>

          {/* Song */}
          <div className="rounded-xl bg-content-box px-5 py-3.5 min-w-0">
            <p className="text-base sm:text-lg font-medium text-white leading-7">
              {t('levelDetail.info.song')}
            </p>
            {demon.musicUrl ? (
              <a
                href={demon.musicUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-light text-text-gray hover:text-red transition-colors max-w-full"
              >
                <span className="truncate">
                  {demon.musicId} {demon.musicCreatorName} - {demon.musicName}
                </span>
                <ExternalLink size={13} className="shrink-0" />
              </a>
            ) : (
              <p className="text-sm font-light text-text-gray truncate leading-5">
                {demon.musicId} {demon.musicCreatorName} - {demon.musicName}
              </p>
            )}
          </div>

          {/* Length */}
          <div className="rounded-xl bg-content-box px-5 py-3.5">
            <p className="text-base sm:text-lg font-medium text-white leading-7">
              {t('levelDetail.info.length')}
            </p>
            <p className="text-sm font-light text-text-gray leading-5">
              {demon.durationLabel || demon.length || '—'}
              {demon.levelPassword ? ` · ${demon.levelPassword}` : ''}
            </p>
          </div>

          {/* Game Version */}
          <div className="rounded-xl bg-content-box px-5 py-3.5">
            <p className="text-base sm:text-lg font-medium text-white leading-7">
              {t('levelDetail.info.createdIn')}
            </p>
            <p className="text-sm font-light text-text-gray leading-5">
              {demon.gameVersion || '2.1'}
              {demon.requirement < 100
                ? ` · ${t('levelDetail.info.requirement', { percent: demon.requirement })}`
                : ''}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default LevelMediaAndInfo;
