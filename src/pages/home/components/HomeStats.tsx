import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import QueryError from '../../../components/query-error/QueryError';
import Skeleton from '../../../components/skeleton/Skeleton';
import { useFetchStats } from '../../../hooks/stats/useFetchStats';
import { formatPoints } from '../../../utils';

export default function HomeStats() {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError, refetch } = useFetchStats();
  if (isError) return <QueryError onRetry={() => void refetch()} />;
  if (isLoading || !data) return <Skeleton className="h-28 w-full rounded-2xl" />;
  const stats = [
    ['players', data.totalPlayers.toLocaleString(i18n.language)],
    ['demons', data.totalDemons.toLocaleString(i18n.language)],
    ['records', data.totalAcceptedRecords.toLocaleString(i18n.language)],
    ['points', formatPoints(data.totalPoints)],
  ];
  return (
    <Card variant="box" className="grid grid-cols-2 lg:grid-cols-4 gap-6 p-6 sm:p-8 text-center">
      {stats.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-2 min-w-0">
          <span className="text-xs sm:text-sm text-text-gray">{t(`home.stats.${label}`)}</span>
          <span className="text-xl sm:text-3xl text-red font-semibold break-words">{value}</span>
        </div>
      ))}
    </Card>
  );
}
