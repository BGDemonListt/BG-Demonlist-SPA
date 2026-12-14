import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const MOCK_DEMO_ACCOUNTS = [
  { label: 'Admin (iceblivionx)', email: 'admin@bgdl.bg' },
  { label: 'Player (Kir1lkata)', email: 'kiril@bgdl.bg' },
  { label: 'New User (BGDasher)', email: 'dasher@bgdl.bg' },
];

interface MockQuickLoginPanelProps {
  isPending: boolean;
  onQuickLogin: (email: string) => void;
}

export function MockQuickLoginPanel({
  isPending,
  onQuickLogin,
}: MockQuickLoginPanelProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl bg-content-box border border-box-outline p-4 flex flex-col gap-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold text-red uppercase tracking-wider">
        <Sparkles size={14} />
        <span>{t('auth.mockDemoTitle')}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {MOCK_DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            disabled={isPending}
            onClick={() => onQuickLogin(account.email)}
            className="px-3 py-1.5 rounded-lg bg-box border border-box-outline hover:border-red text-xs text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {account.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default MockQuickLoginPanel;
