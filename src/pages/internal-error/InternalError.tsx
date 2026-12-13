import { Home as HomeIcon, RefreshCw, ServerCrash } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import { CONTACT_EMAIL } from '../../constants';
import { RoutePage } from '../../types';

export default function InternalError() {
  const { t } = useTranslation([], { keyPrefix: 'errors' });

  function handleRefresh() {
    window.location.reload();
  }

  return (
    <section className="bgdl-container py-16 sm:py-24 flex items-center justify-center min-h-[65vh]">
      <Card
        variant="box"
        className="w-full max-w-xl p-8 sm:p-12 flex flex-col items-center text-center gap-5"
      >
        <div className="w-16 h-16 rounded-2xl bg-box-red border border-box-red-outline flex items-center justify-center text-red">
          <ServerCrash size={32} />
        </div>

        <p className="text-7xl sm:text-8xl font-bold leading-none text-red tracking-tight select-none">
          500
        </p>

        <h1 className="text-2xl sm:text-3xl font-semibold text-white">
          {t('500.title')}
        </h1>

        <p className="text-sm sm:text-base font-light text-text-gray max-w-md leading-6">
          {t('500.description', { email: CONTACT_EMAIL })}
        </p>

        <div className="flex flex-wrap justify-center gap-3 mt-2">
          <Link to={RoutePage.HOME}>
            <Button variant="primary" leftIcon={<HomeIcon size={16} />}>
              {t('500.go-home')}
            </Button>
          </Link>

          <Button
            variant="outline"
            onClick={handleRefresh}
            leftIcon={<RefreshCw size={15} />}
          >
            {t('500.refresh')}
          </Button>
        </div>
      </Card>
    </section>
  );
}
