import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToastNotification } from '../../../hooks/useToastNotification';

interface CopyLevelIdButtonProps {
  levelId: number;
}

export function CopyLevelIdButton({ levelId }: CopyLevelIdButtonProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(levelId));
      setCopied(true);
      emitToast(t('levelDetail.copiedId', { id: levelId }), 'success');
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      emitToast(t('levelDetail.copyFailed'), 'error');
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="h-10 px-3.5 rounded-xl bg-box border border-box-outline hover:border-red text-xs font-medium text-text-gray hover:text-white inline-flex items-center gap-2 transition-colors cursor-pointer"
    >
      {copied ? (
        <Check size={14} className="text-[#22c55e]" />
      ) : (
        <Copy size={14} />
      )}
      <span>ID: {levelId}</span>
    </button>
  );
}

export default CopyLevelIdButton;
