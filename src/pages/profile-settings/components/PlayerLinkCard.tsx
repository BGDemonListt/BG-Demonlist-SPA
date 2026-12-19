import { ExternalLink, Unlink, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import ConfirmModal from '../../../components/confirm-modal/ConfirmModal';
import { useUnlinkMyPlayer } from '../../../hooks/users/useUnlinkMyPlayer';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { buildPlayerProfileRoute, type IPublicUser } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';

interface PlayerLinkCardProps {
  user: IPublicUser;
}

export function PlayerLinkCard({ user }: PlayerLinkCardProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const unlinkMyPlayer = useUnlinkMyPlayer();

  if (!user.playerId) return null;

  const handleConfirmUnlink = async () => {
    try {
      await unlinkMyPlayer.mutateAsync();
      setConfirmOpen(false);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <>
      <Card
        variant="box"
        className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-box-red border border-box-red-outline flex items-center justify-center shrink-0">
            <UserCheck size={18} className="text-red" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white">
              {t('settings.linkedPlayerTitle')}
            </h3>
            <p className="text-xs text-text-gray mt-1">
              {t('settings.linkedPlayerDescription')}
            </p>
            <Link
              to={buildPlayerProfileRoute(user.playerId)}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-red hover:underline"
            >
              <span>{user.name}</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<Unlink size={14} />}
          onClick={() => setConfirmOpen(true)}
          className="shrink-0"
        >
          {t('settings.unlinkPlayer')}
        </Button>
      </Card>

      <ConfirmModal
        isOpen={confirmOpen}
        title={t('settings.unlinkPlayerTitle')}
        description={t('settings.unlinkPlayerDescription')}
        confirmLabel={t('settings.unlinkPlayer')}
        isLoading={unlinkMyPlayer.isPending}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleConfirmUnlink()}
      />
    </>
  );
}

export default PlayerLinkCard;
