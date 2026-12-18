import {
  Award,
  Calendar,
  ClipboardCheck,
  Flame,
  Tags,
  UserCheck,
  Users,
} from 'lucide-react';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet } from 'react-router';
import PageLoader from '../../components/page-loader/PageLoader';
import SectionBanner from '../../components/section-banner/SectionBanner';
import { RoutePage } from '../../types';
import { cn } from '../../utils';

export function AdminLayout() {
  const { t } = useTranslation();

  const tabs = [
    {
      to: RoutePage.ADMIN_RECORDS,
      label: t('admin.tabs.records'),
      icon: ClipboardCheck,
    },
    {
      to: RoutePage.ADMIN_DEMONS,
      label: t('admin.tabs.demons'),
      icon: Flame,
    },
    {
      to: RoutePage.ADMIN_TAGS,
      label: t('admin.tabs.tags'),
      icon: Tags,
    },
    {
      to: RoutePage.ADMIN_EVENTS,
      label: t('admin.tabs.events'),
      icon: Calendar,
    },
    {
      to: RoutePage.ADMIN_BADGES,
      label: t('admin.tabs.badges'),
      icon: Award,
    },
    {
      to: RoutePage.ADMIN_CLAIMS,
      label: t('admin.tabs.claims'),
      icon: UserCheck,
    },
    {
      to: RoutePage.ADMIN_USERS,
      label: t('admin.tabs.users'),
      icon: Users,
    },
  ];

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6">
      <SectionBanner title={t('admin.title')} as="h1" />

      <nav
        aria-label={t('admin.title')}
        className="flex items-center gap-2.5 overflow-x-auto pb-1"
      >
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'h-11 px-4 rounded-xl border-2 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors shrink-0',
                isActive
                  ? 'bg-box-red border-red text-white'
                  : 'bg-box border-box-outline text-text-gray hover:text-white hover:border-red/60',
              )
            }
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </div>
  );
}

export default AdminLayout;
