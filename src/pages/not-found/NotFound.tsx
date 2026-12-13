import { Compass, Home as HomeIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../components/button/buttonStyles';
import Card from '../../components/card/Card';
import { RoutePage } from '../../types';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <section className="bgdl-container py-16 sm:py-24 flex items-center justify-center min-h-[65vh]">
      <Card
        variant="box"
        className="w-full max-w-xl p-8 sm:p-12 flex flex-col items-center text-center gap-5"
      >
        <div className="w-16 h-16 rounded-2xl bg-box-red border border-box-red-outline flex items-center justify-center text-red">
          <Compass size={32} />
        </div>

        <p className="text-7xl sm:text-8xl font-bold leading-none text-red tracking-tight select-none">
          404
        </p>

        <h1 className="text-2xl sm:text-3xl font-semibold text-white">
          {t('errors.404.title')}
        </h1>

        <p className="text-sm sm:text-base font-light text-text-gray max-w-md leading-6">
          {t('errors.404.description')}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
          <Link to={RoutePage.HOME} className={getButtonClasses('primary')}>
            <HomeIcon size={16} />
            <span>{t('errors.404.goHome')}</span>
          </Link>
          <Link
            to={RoutePage.DEMON_LIST}
            className={getButtonClasses('outline')}
          >
            {t('errors.404.browseDemons')}
          </Link>
        </div>
      </Card>
    </section>
  );
}
