import { Award, ExternalLink } from 'lucide-react';
import { Link } from 'react-router';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { buildPlayerProfileRoute, type IDemonVictor } from '../../../types';
import { cn } from '../../../utils';

interface VictorRowProps {
  victor: IDemonVictor;
  rank: number;
}

export function VictorRow({ victor, rank }: VictorRowProps) {
  const isFirst = victor.isFirstVictor;

  return (
    <div
      className={cn(
        'rounded-xl bg-content-box border px-4 sm:px-5 py-3 grid grid-cols-1 md:grid-cols-[90px_1fr_140px] gap-2.5 md:gap-4 items-center transition-colors',
        isFirst
          ? 'border-red bg-box-red/40'
          : 'border-box-outline/40 hover:border-box-outline',
      )}
    >
      <span
        className={cn(
          'text-sm font-semibold',
          isFirst ? 'text-red' : 'text-white',
        )}
      >
        #{rank}
        <span className="block text-xs text-text-gray">{victor.progress}%</span>
      </span>

      <div className="flex items-center gap-3 min-w-0">
        <RegionFlag region={victor.player.region} size="sm" />
        <Link
          to={buildPlayerProfileRoute(victor.player.id)}
          className="text-sm sm:text-base font-medium text-white underline underline-offset-4 decoration-box-outline hover:text-red hover:decoration-red transition-colors truncate"
        >
          {victor.player.name}
        </Link>
        {victor.player.badges && victor.player.badges.length > 0 && (
          <div className="flex items-center gap-1 shrink-0">
            {victor.player.badges.slice(0, 2).map((badge) => (
              <span
                key={badge.id}
                title={badge.name}
                style={{ color: badge.color ?? undefined }}
                className="inline-flex items-center justify-center"
              >
                <Award size={15} />
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex md:justify-end">
        <a
          href={victor.youtubeUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue hover:underline"
        >
          <span>Youtube</span>
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}

export default VictorRow;
