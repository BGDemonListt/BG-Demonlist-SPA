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
import AdminLayout from './pages/admin/AdminLayout';
import AdminBadges from './pages/admin/badges/AdminBadges';
import AdminClaims from './pages/admin/claims/AdminClaims';
import AdminDemons from './pages/admin/demons/AdminDemons';
import AdminEvents from './pages/admin/events/AdminEvents';
import AdminRecords from './pages/admin/records/AdminRecords';
import AdminTags from './pages/admin/tags/AdminTags';
import AdminUsers from './pages/admin/users/AdminUsers';
import ForgottenPassword from './pages/auth/forgotten-password/ForgottenPassword';
import Login from './pages/auth/login/Login';
import ProcessDiscordLink from './pages/auth/process-discord-link/ProcessDiscordLink';
import ProcessOAuth2 from './pages/auth/process-oauth2/ProcessOAuth2';
import Register from './pages/auth/register/Register';
import DemonList from './pages/demon-list/DemonList';
import Calculator from './pages/calculator/Calculator';
import Events from './pages/events/Events';
import Home from './pages/home/Home';
import Leaderboard from './pages/leaderboard/Leaderboard';
import LevelDetail from './pages/level-detail/LevelDetail';
import NotFound from './pages/not-found/NotFound';
import Profile from './pages/profile/Profile';
import ProfileSettings from './pages/profile-settings/ProfileSettings';
import Roulette from './pages/roulette/Roulette';
import Rules from './pages/rules/Rules';
import SubmitRecord from './pages/submit-record/SubmitRecord';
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
      <Route
        path={RoutePage.FORGOTTEN_PASSWORD}
        element={<ForgottenPassword />}
      />
      <Route path={RoutePage.PROCESS_OAUTH2} element={<ProcessOAuth2 />} />

      {/* Authenticated user pages & OAuth callbacks */}
      <Route element={<ProtectedRoute />}>
        <Route
          path={RoutePage.PROFILE_SETTINGS}
          element={<ProfileSettings />}
        />
        <Route path={RoutePage.SUBMIT_RECORD} element={<SubmitRecord />} />
        <Route
          path={RoutePage.PROCESS_DISCORD_LINK}
          element={<ProcessDiscordLink />}
        />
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
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);
