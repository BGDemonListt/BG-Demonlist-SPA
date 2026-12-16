import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SearchInput from '../../../components/search-input/SearchInput';
import Skeleton from '../../../components/skeleton/Skeleton';
import { useAuth } from '../../../contexts/AuthContext';
import { useDeleteUser } from '../../../hooks/users/useDeleteUser';
import { useFetchAdminUsers } from '../../../hooks/users/useFetchAdminUsers';
import { useUpdateAdminUser } from '../../../hooks/users/useUpdateAdminUser';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { Role, type IAdminUser } from '../../../types';
import { cn, extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AdminUserRow from './components/AdminUserRow';
import AssignPlayerModal from './components/AssignPlayerModal';

const ROLE_FILTERS: (Role | null)[] = [null, Role.ADMIN, Role.USER];

export function AdminUsers() {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const { emitToast } = useToastNotification();
  const [role, setRole] = useState<Role | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [assigningUser, setAssigningUser] = useState<IAdminUser | null>(null);

  const { data, isLoading, isError, refetch } = useFetchAdminUsers({
    role,
    search,
    page,
  });
  const updateUser = useUpdateAdminUser();
  const deleteUser = useDeleteUser();

  const handleUpdate = async (updated: IAdminUser) => {
    try {
      await updateUser.mutateAsync(updated);
      emitToast(t('admin.users.updatedToast'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteUser.mutateAsync(id);
      emitToast(t('admin.users.deletedToast'), 'info');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const users = data?.content ?? [];
  const isBusy = updateUser.isPending || deleteUser.isPending;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {ROLE_FILTERS.map((filter) => (
          <button
            key={filter ?? 'ALL'}
            type="button"
            onClick={() => {
              setRole(filter);
              setPage(1);
            }}
            className={cn(
              'h-10 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
              role === filter
                ? 'bg-box-red border-red text-white'
                : 'bg-box border-box-outline text-text-gray hover:text-white',
            )}
          >
            {filter ?? t('admin.filters.all')}
          </button>
        ))}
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
        {isError ? (
          <QueryError onRetry={() => void refetch()} />
        ) : isLoading ? (
          <Skeleton className="h-36 w-full rounded-xl" />
        ) : users.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-gray">
            {t('admin.users.empty')}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {users.map((u) => (
              <AdminUserRow
                key={u.id}
                user={u}
                isSelf={currentUser?.id === u.id}
                isBusy={isBusy}
                onToggleRole={() =>
                  void handleUpdate({
                    ...u,
                    role: u.role === Role.ADMIN ? Role.USER : Role.ADMIN,
                  })
                }
                onToggleEnabled={() =>
                  void handleUpdate({ ...u, enabled: !u.enabled })
                }
                onAssignPlayer={() => setAssigningUser(u)}
                onDelete={() => void handleDelete(u.id)}
              />
            ))}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={data?.totalPages ?? 1}
          onPageChange={setPage}
        />
      </Card>

      <AssignPlayerModal
        user={assigningUser}
        onClose={() => setAssigningUser(null)}
      />
    </div>
  );
}

export default AdminUsers;
