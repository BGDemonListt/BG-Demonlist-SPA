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

  const groups = [
    {
      label: t('admin.navigation.moderation'),
      tabs: [
        { to: RoutePage.ADMIN_RECORDS, label: t('admin.tabs.records'), icon: ClipboardCheck },
        { to: RoutePage.ADMIN_CLAIMS, label: t('admin.tabs.claims'), icon: UserCheck },
        { to: RoutePage.ADMIN_USERS, label: t('admin.tabs.users'), icon: Users },
      ],
    },
    {
      label: t('admin.navigation.demonList'),
      tabs: [
        { to: RoutePage.ADMIN_DEMONS, label: t('admin.tabs.demons'), icon: Flame },
        { to: RoutePage.ADMIN_TAGS, label: t('admin.tabs.tags'), icon: Tags },
      ],
    },
    {
      label: t('admin.navigation.content'),
      tabs: [
        { to: RoutePage.ADMIN_EVENTS, label: t('admin.tabs.events'), icon: Calendar },
        { to: RoutePage.ADMIN_BADGES, label: t('admin.tabs.badges'), icon: Award },
      ],
    },
  ];

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6">
      <SectionBanner title={t('admin.title')} as="h1" />

      <nav
        aria-label={t('admin.title')}
        className="grid gap-4 rounded-2xl border border-box-outline bg-box p-4 sm:p-5 lg:grid-cols-[1.2fr_1fr_1.1fr] lg:gap-5"
      >
        {groups.map((group) => (
          <div key={group.label} role="group" aria-label={group.label} className="min-w-0 flex flex-col gap-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-gray">{group.label}</p>
            <div className="flex flex-wrap gap-2">
              {group.tabs.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'min-h-10 px-3 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red',
                      isActive
                        ? 'bg-box-red border-red text-white'
                        : 'bg-content-box border-box-outline text-text-gray hover:text-white hover:border-red/60',
                    )
                  }
                >
                  <Icon size={15} className="shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </div>
  );
}

export default AdminLayout;
