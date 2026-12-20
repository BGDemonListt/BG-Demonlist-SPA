import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import Card from '../../../components/card/Card';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import SkeletonRows from '../../../components/skeleton/SkeletonRows';
import { RoutePage, type IRecordSubmission } from '../../../types';
import RecordStatusRow from './RecordStatusRow';

interface RecordStatusListProps {
  records: IRecordSubmission[];
  isLoading: boolean;
  startNumber?: number;
}

export function RecordStatusList({
  records,
  isLoading,
  startNumber = 0,
}: RecordStatusListProps) {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-4">
      <SectionBanner title={t('settings.recordStatusTitle')} as="h2" />

      <Card variant="box" className="p-4 sm:p-6">
        <SkeletonHandoff isLoading={isLoading} fallback={<SkeletonRows count={4} className="flex flex-col gap-3" rowClassName="h-[68px]" />}>
          {records.length === 0 ? (
            <div className="py-12 px-4 flex flex-col items-center text-center gap-3.5">
              <p className="text-base font-semibold text-white">
                {t('settings.noRecordsTitle')}
              </p>
              <p className="text-sm text-text-gray max-w-sm">
                {t('settings.noRecordsDescription')}
              </p>
              <Link
                to={RoutePage.SUBMIT_RECORD}
                className={getButtonClasses('primary', 'sm', 'mt-1')}
              >
                <Plus size={15} />
                <span>{t('nav.submitRecord')}</span>
              </Link>
            </div>
          ) : (
            <div className="max-h-[460px] overflow-y-auto pr-1.5 flex flex-col gap-3">
              {records.map((record, index) => (
                <RecordStatusRow
                  key={record.id}
                  record={record}
                  displayNumber={record.recordNumber ?? startNumber + index + 1}
                />
              ))}
            </div>
          )}
        </SkeletonHandoff>
      </Card>
    </section>
  );
}

export default RecordStatusList;
