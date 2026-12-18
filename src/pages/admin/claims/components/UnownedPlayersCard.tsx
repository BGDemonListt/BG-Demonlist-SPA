import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../../components/button/Button';
import Card from '../../../../components/card/Card';
import Pagination from '../../../../components/pagination/Pagination';
import RegionFlag from '../../../../components/region-flag/RegionFlag';
import SearchInput from '../../../../components/search-input/SearchInput';
import Skeleton from '../../../../components/skeleton/Skeleton';
import { useFetchPlayerLookup } from '../../../../hooks/players/useFetchPlayerLookup';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { buildPlayerProfileRoute } from '../../../../types';
import { formatPoints } from '../../../../utils';

interface UnownedPlayersCardProps {
  onCreateClick: () => void;
}

export function UnownedPlayersCard({ onCreateClick }: UnownedPlayersCardProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const debouncedName = useDebouncedValue(name, 250);
  const [page, setPage] = useState(1);
  const { data, isLoading } = useFetchPlayerLookup({
    name: debouncedName,
    unownedOnly: true,
    page,
    size: 10,
  });

  const players = data?.content ?? [];

  return (
    <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          {t('admin.claims.unownedTitle')}
        </h2>
        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<Plus size={14} />}
          onClick={onCreateClick}
        >
          {t('admin.claims.createPlayerButton')}
        </Button>
      </div>

      <SearchInput
        value={name}
        onChange={(val) => {
          setName(val);
          setPage(1);
        }}
        onClear={() => {
          setName('');
          setPage(1);
        }}
        placeholder={t('leaderboard.searchPlaceholder')}
        clearAriaLabel={t('leaderboard.clearSearch')}
      />

      {isLoading ? (
        <Skeleton className="h-32 w-full rounded-xl" />
      ) : players.length === 0 ? (
        <p className="py-6 text-center text-sm text-text-gray">
          {t('admin.claims.noUnowned')}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {players.map((p) => (
            <div
              key={p.id}
              className="rounded-xl bg-content-box border border-box-outline/70 px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <RegionFlag region={p.region} size="sm" />
                <Link
                  to={buildPlayerProfileRoute(p.id)}
                  className="text-sm font-medium text-white hover:text-red truncate"
                >
                  {p.name}
                </Link>
              </div>
              <span className="text-xs text-red font-semibold shrink-0">
                {formatPoints(p.points)} {t('common.pointsShort')}
              </span>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={data?.totalPages ?? 1}
        onPageChange={setPage}
      />
    </Card>
  );
}

export default UnownedPlayersCard;
