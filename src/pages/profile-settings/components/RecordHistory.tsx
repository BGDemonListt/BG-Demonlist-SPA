import { useState } from 'react';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import { useFetchMyRecords } from '../../../hooks/records/useFetchMyRecords';
import RecordStatusList from './RecordStatusList';

export default function RecordHistory({ playerId }: { playerId: string | null }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useFetchMyRecords(playerId, { page });

  if (isError) return <QueryError onRetry={() => void refetch()} />;

  return (
    <section className="flex flex-col gap-4">
      <RecordStatusList
        records={data?.content ?? []}
        isLoading={isLoading}
        startNumber={((data?.page ?? page) - 1) * (data?.size ?? 20)}
      />
      <Pagination currentPage={page} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
    </section>
  );
}
