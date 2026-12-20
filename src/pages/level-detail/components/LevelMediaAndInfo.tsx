import { VideoOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import type { IDemonDetails } from '../../../types';
import { getYouTubeEmbedUrl } from '../../../utils';
import LevelInfoGrid from './LevelInfoGrid';

interface LevelMediaAndInfoProps {
  demon: IDemonDetails;
}

export function LevelMediaAndInfo({ demon }: LevelMediaAndInfoProps) {
  const { t } = useTranslation();
  const embedUrl = getYouTubeEmbedUrl(demon.youtubeUrl);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(380px,500px)_1fr] gap-5 items-stretch">
      <Card
        variant="box"
        className="overflow-hidden lg:min-h-[278px] flex items-center justify-center bg-black"
      >
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={`${demon.levelTitle} verification video`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="block w-full aspect-video border-0"
          />
        ) : (
          <div className="flex w-full aspect-video lg:aspect-auto flex-col items-center justify-center gap-2 text-text-gray p-6 text-center">
            <VideoOff size={32} />
            <span className="text-sm">{t('levelDetail.noVideo')}</span>
          </div>
        )}
      </Card>

      <LevelInfoGrid demon={demon} />
    </div>
  );
}

export default LevelMediaAndInfo;
