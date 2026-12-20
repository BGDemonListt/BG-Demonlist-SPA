import { Pencil } from 'lucide-react';
import { lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/button/Button';
import GuidelinesMarkdown from '../../components/guidelines-markdown/GuidelinesMarkdown';
import QueryError from '../../components/query-error/QueryError';
import Skeleton from '../../components/skeleton/Skeleton';
import SkeletonHandoff from '../../components/skeleton/SkeletonHandoff';
import SkeletonSuspense from '../../components/skeleton/SkeletonSuspense';
import { useFetchGuidelines } from '../../hooks/guidelines/useFetchGuidelines';
import { useAuth } from '../../contexts/AuthContext';
import { RulesSkeletonContent } from '../PageSkeletons';

const GuidelinesEditor = lazy(() => import('../../components/guidelines-editor/GuidelinesEditor'));

export function Rules() {
  const { t, i18n } = useTranslation();
  const { isAdmin } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const { data, isLoading, isError, refetch } = useFetchGuidelines();
  return (
    <div className="bgdl-container py-8 sm:py-12">
      <SkeletonHandoff isLoading={isLoading || (!isError && !data)} fallback={<RulesSkeletonContent />}>
        {!data ? <QueryError onRetry={() => void refetch()} /> : isAdmin && isEditing ? (
          <SkeletonSuspense fallback={
            <div className="flex flex-col gap-5">
              <Skeleton className="h-10 w-64 max-w-full" />
              <Skeleton className="h-[560px] rounded-2xl" />
            </div>
          }>
            <GuidelinesEditor guidelines={data} initialView="split" onClose={() => setIsEditing(false)} />
          </SkeletonSuspense>
        ) : (
          <>
            {isAdmin && (
              <div className="mb-5 flex justify-end">
                <Button size="sm" variant="surface" leftIcon={<Pencil size={15} />} onClick={() => setIsEditing(true)}>
                  {t('admin.guidelines.editGuidelines')}
                </Button>
              </div>
            )}
            <GuidelinesMarkdown markdown={(i18n.resolvedLanguage ?? i18n.language).startsWith('en') ? data.markdownEn : data.markdownBg} />
          </>
        )}
      </SkeletonHandoff>
    </div>
  );
}

export default Rules;
