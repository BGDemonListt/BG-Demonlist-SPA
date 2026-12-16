import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Modal from '../../../components/modal/Modal';

interface RouletteGiveUpModalProps {
  isOpen: boolean;
  completedCount: number;
  onClose: () => void;
  onConfirm: () => void;
}

export function RouletteGiveUpModal({
  isOpen,
  completedCount,
  onClose,
  onConfirm,
}: RouletteGiveUpModalProps) {
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('roulette.giveUpModal.title')}
      size="sm"
    >
      <div className="flex flex-col gap-5">
        <p className="text-sm text-text-gray leading-relaxed">
          {t('roulette.giveUpModal.description', { completed: completedCount })}
        </p>
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t('settings.cancel')}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onConfirm}>
            {t('roulette.giveUp')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default RouletteGiveUpModal;
