import { I18nextProvider } from 'react-i18next';
import { Outlet } from 'react-router';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthProvider from './components/auth-provider/AuthProvider';
import ErrorBoundary from './components/error-boundary/ErrorBoundary';
import Footer from './components/footer/Footer';
import Header from './components/header/Header';
import QueryClientProvider from './components/query-client-provider/QueryClientProvider';
import i18n from './lib/i18n';

export default function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <ErrorBoundary>
        <QueryClientProvider>
          <AuthProvider>
            <div className="bgdl-grid-canvas min-h-screen text-white flex flex-col">
              <Header />

              <main className="flex-1">
                <Outlet />
              </main>

              <Footer />

              <ToastContainer
                theme="dark"
                toastClassName="!bg-box !border !border-box-outline !text-white !rounded-xl"
              />
            </div>
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </I18nextProvider>
  );
}
