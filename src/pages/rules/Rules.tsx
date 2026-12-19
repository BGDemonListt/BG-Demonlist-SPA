import { Pencil } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/button/Button';
import GuidelinesMarkdown from '../../components/guidelines-markdown/GuidelinesMarkdown';
import QueryError from '../../components/query-error/QueryError';
import Skeleton from '../../components/skeleton/Skeleton';
import SkeletonLoading from '../../components/skeleton/SkeletonLoading';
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
      {isError && !data ? <QueryError onRetry={() => void refetch()} /> : isLoading || !data ? (
        <SkeletonLoading><RulesSkeletonContent /></SkeletonLoading>
      ) : isAdmin && isEditing ? (
        <Suspense fallback={
          <SkeletonLoading>
            <Skeleton className="h-10 w-64 max-w-full mb-5" />
            <Skeleton className="h-[560px] rounded-2xl" />
          </SkeletonLoading>
        }>
          <GuidelinesEditor guidelines={data} initialView="split" onClose={() => setIsEditing(false)} />
        </Suspense>
      ) : (
        <div className="bgdl-skeleton-reveal">
          {isAdmin && (
            <div className="mb-5 flex justify-end">
              <Button size="sm" variant="surface" leftIcon={<Pencil size={15} />} onClick={() => setIsEditing(true)}>
                {t('admin.guidelines.editGuidelines')}
              </Button>
            </div>
          )}
          <GuidelinesMarkdown markdown={(i18n.resolvedLanguage ?? i18n.language).startsWith('en') ? data.markdownEn : data.markdownBg} />
        </div>
      )}
    </div>
  );
}

export default Rules;
