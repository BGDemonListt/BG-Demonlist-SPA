import { useTranslation } from 'react-i18next';
import gdbgcDiscordImg from '../../assets/gdbgc-discord.png';
import { DISCORD_INVITE_URL } from '../../constants';
import Button from '../button/Button';
import Card from '../card/Card';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="w-full pt-12 pb-8 mt-auto">
      <div className="bgdl-container flex flex-col gap-6">
        <Card
          variant="box"
          className="px-6 sm:px-10 lg:px-12 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-[1fr_auto_auto] items-center gap-8"
        >
          <div className="flex flex-col items-start gap-5 max-w-2xl">
            <h3 className="text-2xl sm:text-[32px] font-semibold leading-tight text-white">
              {t('footer.discordTitlePrefix')}{' '}
              <span className="text-red">{t('footer.discordHighlight')}</span>{' '}
              {t('footer.discordTitleSuffix')}
            </h3>

            <p className="text-sm sm:text-base font-light text-text-gray leading-6">
              {t('footer.discordSubtitle')}
            </p>

            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-block"
            >
              <Button variant="primary">{t('footer.joinButton')}</Button>
            </a>
          </div>

          <div
            aria-hidden="true"
            className="hidden lg:block w-px h-44 bg-box-outline"
          />

          <div className="flex items-center justify-center lg:justify-end">
            <img
              src={gdbgcDiscordImg}
              alt="GDBGC Discord Community"
              loading="lazy"
              className="w-[240px] sm:w-[300px] lg:w-[340px] h-auto object-contain select-none"
            />
          </div>
        </Card>

        <p className="text-center text-sm font-light text-box-outline select-none">
          © {new Date().getFullYear()} BGDL All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
