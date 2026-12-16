import { Download, Upload } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IRouletteSavedState } from '../types/roulette.types';

interface RouletteSaveControlsProps {
  state: IRouletteSavedState;
  onImport: (rawJson: string) => boolean;
}

export function RouletteSaveControls({
  state,
  onImport,
}: RouletteSaveControlsProps) {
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
    link.download = `bgdl-roulette-${state.currentPercent}pct.json`;
    link.click();
    URL.revokeObjectURL(url);
    emitToast(t('roulette.saveModal.exportedToast'), 'success');
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    const ok = onImport(await file.text());
    emitToast(
      ok
        ? t('roulette.saveModal.importedToast')
        : t('roulette.saveModal.invalidFile'),
      ok ? 'success' : 'error',
    );
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<Download size={14} />}
          onClick={handleExport}
        >
          {t('roulette.settings.export')}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<Upload size={14} />}
          onClick={() => fileInputRef.current?.click()}
        >
          {t('roulette.settings.import')}
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          void handleImportFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </>
  );
}

export default RouletteSaveControls;
