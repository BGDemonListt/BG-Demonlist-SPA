import { Link2, Unlink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import { useDiscordLinkUrl } from '../../../hooks/auth/useDiscordLinkUrl';
import { useUnlinkDiscord } from '../../../hooks/auth/useUnlinkDiscord';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IPublicUser } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';

interface DiscordConnectionCardProps {
  user: IPublicUser;
}

export function DiscordConnectionCard({ user }: DiscordConnectionCardProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const discordLinkUrl = useDiscordLinkUrl();
  const unlinkDiscord = useUnlinkDiscord();

  const handleLinkDiscord = async () => {
    try {
      const url = await discordLinkUrl.mutateAsync();
      window.location.assign(url);
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const handleUnlinkDiscord = async () => {
    try {
      await unlinkDiscord.mutateAsync();
      emitToast(t('settings.discordUnlinked'), 'info');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <Card
      variant="box"
      className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#5865F2]/15 border border-[#5865F2]/40 flex items-center justify-center shrink-0">
          <Link2 size={18} className="text-[#7984f5]" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-white">
            {t('settings.discordTitle')}
          </h3>
          <p className="text-xs text-text-gray mt-1 truncate">
            {user.discord
              ? t('settings.discordLinkedAs', {
                  username: user.discord.username,
                })
              : t('settings.discordDescription')}
          </p>
        </div>
      </div>

      <div className="shrink-0">
        {user.discord ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={unlinkDiscord.isPending}
            onClick={handleUnlinkDiscord}
          >
            <Unlink size={14} />
            <span>{t('settings.unlinkDiscord')}</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={discordLinkUrl.isPending}
            onClick={handleLinkDiscord}
          >
            <Link2 size={14} />
            <span>{t('settings.linkDiscord')}</span>
          </Button>
        )}
      </div>
    </Card>
  );
}

export default DiscordConnectionCard;
