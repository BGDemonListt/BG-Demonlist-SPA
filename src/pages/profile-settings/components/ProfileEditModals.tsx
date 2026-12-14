import { useTranslation } from 'react-i18next';
import Modal from '../../../components/modal/Modal';
import type { IPublicUser, IRegion } from '../../../types';
import ChangePasswordModal from './ChangePasswordModal';
import EditNameModal from './EditNameModal';
import EditRegionModal from './EditRegionModal';

export type ActiveSettingsModal = 'name' | 'region' | 'password' | null;

interface ProfileEditModalsProps {
  activeModal: ActiveSettingsModal;
  onClose: () => void;
  user: IPublicUser;
  regions: IRegion[];
}

export function ProfileEditModals({
  activeModal,
  onClose,
  user,
  regions,
}: ProfileEditModalsProps) {
  const { t } = useTranslation();

  const title =
    activeModal === 'name'
      ? t('settings.modals.editNameTitle')
      : activeModal === 'region'
        ? t('settings.modals.editRegionTitle')
        : activeModal === 'password'
          ? t('settings.modals.changePasswordTitle')
          : undefined;

  return (
    <Modal isOpen={activeModal !== null} onClose={onClose} title={title}>
      {activeModal === 'name' && (
        <EditNameModal user={user} onClose={onClose} />
      )}
      {activeModal === 'region' && (
        <EditRegionModal user={user} regions={regions} onClose={onClose} />
      )}
      {activeModal === 'password' && (
        <ChangePasswordModal user={user} onClose={onClose} />
      )}
    </Modal>
  );
}

export default ProfileEditModals;
