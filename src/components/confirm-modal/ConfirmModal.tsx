import { useTranslation } from 'react-i18next';
import Button from '../button/Button';
import Modal from '../modal/Modal';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  error?: string;
  confirmLabel?: string;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  description,
  error,
  confirmLabel,
  isLoading = false,
  onClose,
  onConfirm,
}: ConfirmModalProps) {
  const { t } = useTranslation();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col gap-5">
        <p className="text-sm text-text-gray leading-relaxed">{description}</p>
        {error && <p role="alert" className="break-words text-sm text-red">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t('settings.cancel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isLoading}
            onClick={onConfirm}
          >
            {confirmLabel ?? t('admin.actions.delete')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
