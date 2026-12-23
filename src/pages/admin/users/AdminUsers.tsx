import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import ConfirmModal from '../../../components/confirm-modal/ConfirmModal';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SearchInput from '../../../components/search-input/SearchInput';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { AdminRowsSkeleton } from '../AdminSkeletons';
import { useAuth } from '../../../contexts/AuthContext';
import { useDeleteUser } from '../../../hooks/users/useDeleteUser';
import { useFetchAdminUsers } from '../../../hooks/users/useFetchAdminUsers';
import { useUnlinkPlayerFromUser } from '../../../hooks/users/useUnlinkPlayerFromUser';
import { useUpdateAdminUser } from '../../../hooks/users/useUpdateAdminUser';
import { useUpdateUserRole } from '../../../hooks/users/useUpdateUserRole';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { Role, type IAdminUser } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AdminFilterPills from '../components/AdminFilterPills';
import AdminUserRow from './components/AdminUserRow';
import AssignPlayerModal from './components/AssignPlayerModal';

const ROLE_FILTERS: (Role | null)[] = [null, Role.SUPER_ADMIN, Role.ADMIN, Role.USER];

export function AdminUsers() {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const { emitToast } = useToastNotification();
  const [role, setRole] = useState<Role | null>(null);
  const [enabledFilter, setEnabledFilter] = useState<boolean | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [assigningUser, setAssigningUser] = useState<IAdminUser | null>(null);
  const [unlinkingUser, setUnlinkingUser] = useState<IAdminUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<IAdminUser | null>(null);

  const { data, isLoading, isError, refetch } = useFetchAdminUsers({
    role,
    enabled: enabledFilter,
    search: debouncedSearch,
    page,
  });
  const updateUser = useUpdateAdminUser();
  const updateUserRole = useUpdateUserRole();
  const deleteUser = useDeleteUser();
  const unlinkPlayer = useUnlinkPlayerFromUser();

  const handleConfirmUnlink = async () => {
    if (!unlinkingUser) return;
    try {
      await unlinkPlayer.mutateAsync(unlinkingUser.id);
      setUnlinkingUser(null);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const handleUpdate = async (updated: IAdminUser) => {
    try {
      await updateUser.mutateAsync(updated);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const handleToggleRole = async (target: IAdminUser) => {
    try {
      await updateUserRole.mutateAsync({
        userId: target.id,
        role: target.role === Role.ADMIN ? Role.USER : Role.ADMIN,
      });
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    try {
      await deleteUser.mutateAsync(deletingUser.id);
      setDeletingUser(null);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const users = data?.content ?? [];
  const isBusy =
    updateUser.isPending || updateUserRole.isPending || deleteUser.isPending || unlinkPlayer.isPending;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminFilterPills
          options={ROLE_FILTERS.map((filter) => ({
            key: filter ?? 'ALL',
            value: filter,
            label: filter ? t(`admin.users.roles.${filter}`) : t('admin.filters.all'),
          }))}
          selected={role}
          onSelect={(next) => {
            setRole(next);
            setPage(1);
          }}
        />
        <AdminFilterPills
          options={[
            { key: 'ALL_STATUS', value: null, label: t('admin.filters.all') },
            { key: 'ENABLED', value: true, label: t('admin.users.enabled') },
            { key: 'DISABLED', value: false, label: t('admin.users.disabled') },
          ]}
          selected={enabledFilter}
          onSelect={(next) => {
            setEnabledFilter(next);
            setPage(1);
          }}
        />
      </div>

      <SearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onClear={() => {
          setSearch('');
          setPage(1);
        }}
        placeholder={t('admin.users.searchPlaceholder')}
        clearAriaLabel={t('leaderboard.clearSearch')}
      />

      <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-4">
        <SkeletonHandoff isLoading={isLoading} fallback={<AdminRowsSkeleton section="users" />}>
          {isError ? (
            <QueryError onRetry={() => void refetch()} />
          ) : users.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-gray">{t('admin.users.empty')}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {users.map((u) => (
                <AdminUserRow
                  key={u.id}
                  user={u}
                  isSelf={currentUser?.id === u.id}
                  isBusy={isBusy}
                  onToggleRole={
                    currentUser?.role === Role.SUPER_ADMIN && u.role !== Role.SUPER_ADMIN
                      ? () => void handleToggleRole(u)
                      : undefined
                  }
                  onToggleEnabled={() => void handleUpdate({ ...u, enabled: !u.enabled })}
                  onAssignPlayer={() => setAssigningUser(u)}
                  onUnlinkPlayer={() => setUnlinkingUser(u)}
                  onDelete={() => setDeletingUser(u)}
                />
              ))}
            </div>
          )}
        </SkeletonHandoff>
        <Pagination currentPage={page} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
      </Card>

      <AssignPlayerModal user={assigningUser} onClose={() => setAssigningUser(null)} />
      <ConfirmModal
        isOpen={Boolean(unlinkingUser)}
        title={t('admin.users.unlinkTitle')}
        description={t('admin.users.unlinkDescription', {
          name: unlinkingUser?.name ?? '',
        })}
        confirmLabel={t('admin.users.unlinkButton')}
        isLoading={unlinkPlayer.isPending}
        onClose={() => setUnlinkingUser(null)}
        onConfirm={() => void handleConfirmUnlink()}
      />
      <ConfirmModal
        isOpen={Boolean(deletingUser)}
        title={
          deletingUser?.deletedAt
            ? t('admin.confirmDelete.restoreUserTitle')
            : t('admin.confirmDelete.userTitle')
        }
        description={
          deletingUser?.deletedAt
            ? t('admin.confirmDelete.restoreUserDescription', {
                name: deletingUser.name,
              })
            : t('admin.confirmDelete.userDescription', {
                name: deletingUser?.name ?? '',
              })
        }
        confirmLabel={
          deletingUser?.deletedAt ? t('admin.actions.restore') : undefined
        }
        isLoading={deleteUser.isPending}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

export default AdminUsers;
