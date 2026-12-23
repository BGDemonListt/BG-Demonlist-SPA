import { Link2, RotateCcw, Shield, Trash2, Unlink, UserCheck, UserX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../../components/button/Button';
import {
  buildPlayerProfileRoute,
  Role,
  type IAdminUser,
} from '../../../../types';
import { cn } from '../../../../utils';

interface AdminUserRowProps {
  user: IAdminUser;
  isSelf: boolean;
  isBusy: boolean;
  onToggleRole?: () => void;
  onToggleEnabled: () => void;
  onAssignPlayer: () => void;
  onUnlinkPlayer: () => void;
  onDelete: () => void;
}

export function AdminUserRow({
  user,
  isSelf,
  isBusy,
  onToggleRole,
  onToggleEnabled,
  onAssignPlayer,
  onUnlinkPlayer,
  onDelete,
}: AdminUserRowProps) {
  const { t } = useTranslation();
  const isAdmin = user.role === Role.ADMIN;
  const isSuperAdmin = user.role === Role.SUPER_ADMIN;
  const canManageAccountStatus = !isSelf && !isSuperAdmin;
  const isDeleted = Boolean(user.deletedAt);

  return (
    <div
      className={cn(
        'rounded-xl bg-content-box border border-box-outline/80 px-4 sm:px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4',
        isDeleted && 'opacity-70 border-red/40',
      )}
    >
      <div className="min-w-0 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm sm:text-base font-semibold text-white truncate">
            {user.name}
          </span>
          <span
            className={cn(
              'px-2 py-0.5 rounded-full border text-[11px] font-semibold',
              isAdmin || isSuperAdmin
                ? 'bg-box-red border-red/60 text-red'
                : 'bg-box border-box-outline text-text-gray',
            )}
          >
            {t(`admin.users.roles.${user.role}`)}
          </span>
          <span
            className={cn(
              'px-2 py-0.5 rounded-full border text-[11px] font-semibold',
              user.enabled
                ? 'bg-[#0b2912] border-[#196127]/70 text-[#2ecc71]'
                : 'bg-[#2a0b10] border-red/50 text-red',
            )}
          >
            {user.enabled ? t('admin.users.enabled') : t('admin.users.disabled')}
          </span>
          {isDeleted && (
            <span className="px-2 py-0.5 rounded-full border text-[11px] font-semibold bg-[#2a0b10] border-red/60 text-red">
              {t('admin.users.deleted')}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-gray">
          <span>{user.email}</span>
          {user.playerId ? (
            <Link
              to={buildPlayerProfileRoute(user.playerId)}
              className="text-red hover:underline"
            >
              {t('admin.users.linkedProfile')}
            </Link>
          ) : (
            <span>{t('admin.users.noPlayerLinked')}</span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {onToggleRole && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            leftIcon={<Shield size={14} />}
            onClick={onToggleRole}
          >
            {isAdmin ? t('admin.users.demote') : t('admin.users.promote')}
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy || !canManageAccountStatus}
          leftIcon={user.enabled ? <UserX size={14} /> : <UserCheck size={14} />}
          onClick={onToggleEnabled}
        >
          {user.enabled ? t('admin.users.disable') : t('admin.users.enable')}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy || isDeleted}
          leftIcon={<Link2 size={14} />}
          onClick={onAssignPlayer}
        >
          {t('admin.users.assignButton')}
        </Button>

        {user.playerId && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy || isDeleted}
            leftIcon={<Unlink size={14} />}
            onClick={onUnlinkPlayer}
          >
            {t('admin.users.unlinkButton')}
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isBusy || !canManageAccountStatus}
          aria-label={isDeleted ? t('admin.actions.restore') : t('admin.actions.delete')}
          title={isDeleted ? t('admin.actions.restore') : t('admin.actions.delete')}
          onClick={onDelete}
          className={
            isDeleted
              ? 'text-text-gray hover:text-[#2ecc71]'
              : 'text-text-gray hover:text-red'
          }
        >
          {isDeleted ? <RotateCcw size={15} /> : <Trash2 size={15} />}
        </Button>
      </div>
    </div>
  );
}

export default AdminUserRow;
