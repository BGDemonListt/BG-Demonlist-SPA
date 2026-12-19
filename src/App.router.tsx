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
import {
  AdminBadges,
  AdminClaims,
  AdminDemons,
  AdminEvents,
  AdminLayout,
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
import { RoutePage } from './types';

export const router = createBrowserRouter(
  createRoutesFromChildren(
    <Route path={RoutePage.HOME} element={<App />}>
      <Route index element={<Home />} />
      <Route path={RoutePage.DEMON_LIST} element={<DemonList />} />
      <Route path={RoutePage.LEVEL_DETAIL} element={<LevelDetail />} />
      <Route path={RoutePage.LEADERBOARD} element={<Leaderboard />} />
      <Route path={RoutePage.PLAYER_PROFILE} element={<Profile />} />
      <Route path={RoutePage.CALCULATOR} element={<Calculator />} />
      <Route path={RoutePage.EVENTS} element={<Events />} />
      <Route path={RoutePage.ROULETTE} element={<Roulette />} />
      <Route path={RoutePage.RULES} element={<Rules />} />

      {/* Guest-only auth pages */}
      <Route element={<GuestOnlyRoute />}>
        <Route path={RoutePage.LOGIN} element={<Login />} />
        <Route path={RoutePage.REGISTER} element={<Register />} />
      </Route>

      {/* Public password reset & Google OAuth callback */}
      <Route path={RoutePage.FORGOTTEN_PASSWORD} element={<ForgottenPassword />} />
      <Route path={RoutePage.PROCESS_OAUTH2} element={<ProcessOAuth2 />} />

      {/* Authenticated user pages & OAuth callbacks */}
      <Route element={<ProtectedRoute />}>
        <Route path={RoutePage.PROFILE_SETTINGS} element={<ProfileSettings />} />
        <Route path={RoutePage.SUBMIT_RECORD} element={<SubmitRecord />} />
        <Route path={RoutePage.PROCESS_DISCORD_LINK} element={<ProcessDiscordLink />} />
      </Route>

      {/* Admin panel routes */}
      <Route element={<AdminRoute />}>
        <Route path={RoutePage.ADMIN} element={<AdminLayout />}>
          <Route index element={<Navigate to={RoutePage.ADMIN_RECORDS} replace />} />
          <Route path={RoutePage.ADMIN_RECORDS} element={<AdminRecords />} />
          <Route path={RoutePage.ADMIN_DEMONS} element={<AdminDemons />} />
          <Route path={RoutePage.ADMIN_TAGS} element={<AdminTags />} />
          <Route path={RoutePage.ADMIN_EVENTS} element={<AdminEvents />} />
          <Route path={RoutePage.ADMIN_BADGES} element={<AdminBadges />} />
          <Route path={RoutePage.ADMIN_CLAIMS} element={<AdminClaims />} />
          <Route path={RoutePage.ADMIN_USERS} element={<AdminUsers />} />
          <Route path={RoutePage.ADMIN_GUIDELINES} element={<Navigate to={RoutePage.RULES} replace />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);
