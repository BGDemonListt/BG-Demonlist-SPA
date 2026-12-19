import { Wrench } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getButtonClasses } from '../../components/button/buttonStyles';
import Card from '../../components/card/Card';
import LanguageSwitcher from '../../components/header/LanguageSwitcher';
import { DISCORD_INVITE_URL } from '../../constants';
import { Locale } from '../../types';

export function Maintenance() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language?.toLowerCase().startsWith('en')
    ? Locale.EN
    : Locale.BG;

  useEffect(() => {
    document.documentElement.lang = currentLang;
  }, [currentLang]);

  return (
    <div className="bgdl-grid-canvas min-h-screen text-white flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl flex flex-col items-center gap-6">
        <div className="w-full flex items-center justify-between px-1">
          <img
            src="/apple-touch-icon.png"
            alt="BGDL"
            className="h-9 sm:h-10 w-auto object-contain select-none"
          />
          <LanguageSwitcher
            currentLang={currentLang}
            onChange={(lang) => {
              void i18n.changeLanguage(lang);
            }}
          />
        </div>

        <Card
          variant="box"
          className="w-full p-8 sm:p-12 flex flex-col items-center text-center gap-5"
        >
          <div className="w-16 h-16 rounded-2xl bg-box-red border border-box-red-outline flex items-center justify-center text-red">
            <Wrench size={30} />
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-box-red border border-box-red-outline text-red">
            {t('maintenance.badge')}
          </span>

          <h1 className="text-2xl sm:text-3xl font-semibold text-white leading-tight">
            {t('maintenance.title')}
          </h1>

          <p className="text-sm sm:text-base font-light text-text-gray max-w-md leading-6">
            {t('maintenance.description')}
          </p>

          <p className="text-xs sm:text-sm text-text-gray/90">
            {t('maintenance.discordHint')}
          </p>

          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noreferrer"
            className={getButtonClasses('primary', 'md', 'mt-1')}
          >
            {t('footer.joinButton')}
          </a>
        </Card>
      </div>
    </div>
  );
}

export default Maintenance;
