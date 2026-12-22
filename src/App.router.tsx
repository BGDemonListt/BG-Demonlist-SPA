import type { ReactElement } from 'react';
import {
  createBrowserRouter,
  createRoutesFromChildren,
  Navigate,
  Route,
} from 'react-router';
import App from './App';
import {
  AdminRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from './components/authorize-route/AuthorizeRoute';
import { RouteHandoff } from './components/skeleton/RouteHandoff';
import AdminLayout from './pages/admin/AdminLayout';
import { AdminSectionSkeleton } from './pages/admin/AdminSkeletons';
import {
  AdminBadges,
  AdminClaims,
  AdminDemons,
  AdminEvents,
  AdminMapPacks,
  AdminRecords,
  AdminTags,
  AdminUsers,
  Calculator,
  DemonList,
  Events,
  ForgottenPassword,
  Home,
  Leaderboard,
  LevelDetail,
  Login,
  MapPacks,
  NotFound,
  ProcessDiscordLink,
  ProcessOAuth2,
  Profile,
  ProfileSettings,
  Register,
  Roulette,
  Rules,
  SubmitRecord,
} from './pages/lazyPages';
import {
  AuthCallbackPageSkeleton,
  AuthSkeleton,
  CalculatorSkeleton,
  DemonListSkeleton,
  EventsSkeleton,
  ForgottenPasswordSkeleton,
  HomeSkeleton,
  LeaderboardSkeleton,
  LevelDetailSkeleton,
  MapPacksSkeleton,
  NotFoundSkeleton,
  ProfileSettingsSkeleton,
  ProfileSkeleton,
  RouletteSkeleton,
  RulesSkeleton,
  SubmitRecordSkeleton,
} from './pages/PageSkeletons';
import { RoutePage } from './types';

function page(element: ReactElement, fallback: ReactElement) {
  return {
    element: <RouteHandoff fallback={fallback}>{element}</RouteHandoff>,
    handle: { fallback },
  };
}

export const router = createBrowserRouter(
  createRoutesFromChildren(
    <Route path={RoutePage.HOME} element={<App />}>
      <Route index {...page(<Home />, <HomeSkeleton />)} />
      <Route path={RoutePage.DEMON_LIST} {...page(<DemonList />, <DemonListSkeleton />)} />
      <Route path={RoutePage.LEVEL_DETAIL} {...page(<LevelDetail />, <LevelDetailSkeleton />)} />
      <Route path={RoutePage.LEADERBOARD} {...page(<Leaderboard />, <LeaderboardSkeleton />)} />
      <Route path={RoutePage.PLAYER_PROFILE} {...page(<Profile />, <ProfileSkeleton />)} />
      <Route path={RoutePage.CALCULATOR} {...page(<Calculator />, <CalculatorSkeleton />)} />
      <Route path={RoutePage.EVENTS} {...page(<Events />, <EventsSkeleton />)} />
      <Route path={RoutePage.MAP_PACKS} {...page(<MapPacks />, <MapPacksSkeleton />)} />
      <Route path={RoutePage.ROULETTE} {...page(<Roulette />, <RouletteSkeleton />)} />
      <Route path={RoutePage.RULES} {...page(<Rules />, <RulesSkeleton />)} />

      {/* Guest-only auth pages */}
      <Route element={<GuestOnlyRoute />}>
        <Route path={RoutePage.LOGIN} {...page(<Login />, <AuthSkeleton fields={2} oauth />)} />
        <Route path={RoutePage.REGISTER} {...page(<Register />, <AuthSkeleton fields={4} oauth />)} />
      </Route>

      {/* Public password reset & Google OAuth callback */}
      <Route path={RoutePage.FORGOTTEN_PASSWORD} {...page(<ForgottenPassword />, <ForgottenPasswordSkeleton />)} />
      <Route path={RoutePage.PROCESS_OAUTH2} {...page(<ProcessOAuth2 />, <AuthCallbackPageSkeleton />)} />

      {/* Authenticated user pages & OAuth callbacks */}
      <Route element={<ProtectedRoute />}>
        <Route path={RoutePage.PROFILE_SETTINGS} {...page(<ProfileSettings />, <ProfileSettingsSkeleton />)} />
        <Route path={RoutePage.SUBMIT_RECORD} {...page(<SubmitRecord />, <SubmitRecordSkeleton />)} />
        <Route path={RoutePage.PROCESS_DISCORD_LINK} {...page(<ProcessDiscordLink />, <AuthCallbackPageSkeleton />)} />
      </Route>

      {/* Admin panel routes */}
      <Route element={<AdminRoute />}>
        <Route path={RoutePage.ADMIN} element={<AdminLayout />}>
          <Route index element={<Navigate to={RoutePage.ADMIN_RECORDS} replace />} />
          <Route path={RoutePage.ADMIN_RECORDS} {...page(<AdminRecords />, <AdminSectionSkeleton section="records" />)} />
          <Route path={RoutePage.ADMIN_DEMONS} {...page(<AdminDemons />, <AdminSectionSkeleton section="demons" />)} />
          <Route path={RoutePage.ADMIN_MAP_PACKS} {...page(<AdminMapPacks />, <AdminSectionSkeleton section="mapPacks" />)} />
          <Route path={RoutePage.ADMIN_TAGS} {...page(<AdminTags />, <AdminSectionSkeleton section="tags" />)} />
          <Route path={RoutePage.ADMIN_EVENTS} {...page(<AdminEvents />, <AdminSectionSkeleton section="events" />)} />
          <Route path={RoutePage.ADMIN_BADGES} {...page(<AdminBadges />, <AdminSectionSkeleton section="badges" />)} />
          <Route path={RoutePage.ADMIN_CLAIMS} {...page(<AdminClaims />, <AdminSectionSkeleton section="claims" />)} />
          <Route path={RoutePage.ADMIN_USERS} {...page(<AdminUsers />, <AdminSectionSkeleton section="users" />)} />
          <Route path={RoutePage.ADMIN_GUIDELINES} element={<Navigate to={RoutePage.RULES} replace />} />
        </Route>
      </Route>

      <Route path="*" {...page(<NotFound />, <NotFoundSkeleton />)} />
    </Route>,
  ),
);
