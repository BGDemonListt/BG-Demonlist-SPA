import { useState } from 'react';
import { useFetchDemonRecords } from '../../../hooks/demons/useFetchDemonRecords';
import type { IDemonDetails } from '../../../types';
import LevelMediaAndInfo from './LevelMediaAndInfo';
import LevelStatsBar from './LevelStatsBar';
import LevelVictorsTable from './LevelVictorsTable';

export default function LevelRecords({ demon }: { demon: IDemonDetails }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useFetchDemonRecords({ levelId: demon.levelId, page });
  return (
    <>
      <LevelStatsBar demon={demon} totalVictors={data?.totalVictors} firstVictor={data?.firstVictor} isLoading={isLoading} />
      <LevelMediaAndInfo demon={demon} />
      <LevelVictorsTable demon={demon} data={data} isLoading={isLoading} isError={isError}
        onRetry={() => void refetch()} page={page} onPageChange={setPage} />
    </>
  );
}
