import { Download, Upload } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Modal from '../../../components/modal/Modal';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IRouletteSavedState } from '../types/roulette.types';

interface RouletteSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: IRouletteSavedState;
  onImport: (rawJson: string) => boolean;
}

export function RouletteSaveModal({
  isOpen,
  onClose,
  state,
  onImport,
}: RouletteSaveModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bgdl-roulette-round-${state.currentPercent}.json`;
    link.click();
    URL.revokeObjectURL(url);
    emitToast(t('roulette.saveModal.exportedToast'), 'success');
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const ok = onImport(text);
    if (ok) {
      emitToast(t('roulette.saveModal.importedToast'), 'success');
      onClose();
    } else {
      emitToast(t('roulette.saveModal.invalidFile'), 'error');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('roulette.saveModal.title')}
    >
      <div className="flex flex-col gap-5">
        <p className="text-sm text-text-gray leading-relaxed">
          {t('roulette.saveModal.description')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={<Download size={16} />}
            onClick={handleExport}
          >
            {t('roulette.saveModal.exportButton')}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="md"
            leftIcon={<Upload size={16} />}
            onClick={() => fileInputRef.current?.click()}
          >
            {t('roulette.saveModal.importButton')}
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            void handleFileChange(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
    </Modal>
  );
}

export default RouletteSaveModal;
