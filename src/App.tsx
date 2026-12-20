import { I18nextProvider, useTranslation } from 'react-i18next';
import { Outlet, ScrollRestoration, useMatch } from 'react-router';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthProvider from './components/auth-provider/AuthProvider';
import ErrorBoundary from './components/error-boundary/ErrorBoundary';
import Footer from './components/footer/Footer';
import Header from './components/header/Header';
import GuidelinesLoader from './components/guidelines-loader/GuidelinesLoader';
import QueryClientProvider from './components/query-client-provider/QueryClientProvider';
import { FEATURE_FLAGS } from './constants';
import i18n from './lib/i18n';
import Maintenance from './pages/maintenance/Maintenance';
import { RoutePage } from './types';

function AppShell() {
  const { t } = useTranslation();
  const isHomePage = useMatch(RoutePage.HOME) !== null;

  return (
    <div
      className="bgdl-grid-canvas min-h-screen text-white flex flex-col"
      data-winter-mode={FEATURE_FLAGS.WINTER_MODE}
      data-background-snow={!isHomePage}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-red focus:text-white focus:text-sm focus:font-semibold"
      >
        {t('common.skipToContent')}
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <ScrollRestoration />

      <ToastContainer
        theme="dark"
        toastClassName="!bg-box !border !border-box-outline !text-white !rounded-xl"
      />
    </div>
  );
}

export default function App() {
  if (FEATURE_FLAGS.MAINTENANCE_MODE) {
    return (
      <I18nextProvider i18n={i18n}>
        <ErrorBoundary>
          <Maintenance />
        </ErrorBoundary>
      </I18nextProvider>
    );
  }

  return (
    <I18nextProvider i18n={i18n}>
      <ErrorBoundary>
        <QueryClientProvider>
          <GuidelinesLoader />
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </I18nextProvider>
  );
}
