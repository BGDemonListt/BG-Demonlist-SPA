import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import SectionBanner from '../../components/section-banner/SectionBanner';
import { useAuth } from '../../contexts/AuthContext';
import { useFetchRegions } from '../../hooks/players/useFetchRegions';
import { useFetchMyRecords } from '../../hooks/records/useFetchMyRecords';
import { getRegionDisplayName } from '../../utils';
import AccountConnectionsCard from './components/AccountConnectionsCard';
import ProfileEditModals, {
  type ActiveSettingsModal,
} from './components/ProfileEditModals';
import RecordStatusList from './components/RecordStatusList';

export function ProfileSettings() {
  const { t, i18n } = useTranslation();
  const { user, canRequestPlayerClaim } = useAuth();
  const [activeModal, setActiveModal] = useState<ActiveSettingsModal>(null);

  const { data: regions = [] } = useFetchRegions();
  const { data: records = [], isLoading: isRecordsLoading } = useFetchMyRecords(
    user?.playerId ?? null,
    Boolean(user),
  );

  if (!user) {
    return null;
  }

  const currentRegionObj = user.region
    ? regions.find((r) => r.code === user.region) ?? null
    : null;
  const regionLabel = currentRegionObj
    ? getRegionDisplayName(currentRegionObj, i18n.language)
    : t('settings.regionUnset');

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6 sm:gap-7">
      <SectionBanner title={t('settings.title')} as="h1" />

      {/* 3 Quick-Edit Action Cards matching Figma */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveModal('name')}
          className="h-[58px] px-5 rounded-xl bg-box border-2 border-box-outline hover:border-red/70 text-sm font-medium text-text-gray hover:text-white flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          <Pencil size={15} className="shrink-0 text-text-gray" />
          <span className="truncate">
            {t('settings.usernameAction', { name: user.name })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('region')}
          className="h-[58px] px-5 rounded-xl bg-box border-2 border-box-outline hover:border-red/70 text-sm font-medium text-text-gray hover:text-white flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          <Pencil size={15} className="shrink-0 text-text-gray" />
          <span className="truncate">
            {t('settings.regionAction', { region: regionLabel })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('password')}
          className="h-[58px] px-5 rounded-xl bg-box border-2 border-box-outline hover:border-red/70 text-sm font-medium text-text-gray hover:text-white flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          <Pencil size={15} className="shrink-0 text-text-gray" />
          <span className="truncate">{t('settings.passwordAction')}</span>
        </button>
      </div>

      {/* Discord Link & Conditional Player Claim */}
      <AccountConnectionsCard
        user={user}
        canRequestPlayerClaim={canRequestPlayerClaim}
      />

      {/* Record Submission Status History */}
      <RecordStatusList records={records} isLoading={isRecordsLoading} />

      {/* Edit Modals */}
      <ProfileEditModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        user={user}
        regions={regions}
      />
    </div>
  );
}

export default ProfileSettings;
