import { lazy } from 'react';

export const Home = lazy(() => import('./home/Home'));
export const DemonList = lazy(() => import('./demon-list/DemonList'));
export const LevelDetail = lazy(() => import('./level-detail/LevelDetail'));
export const Leaderboard = lazy(() => import('./leaderboard/Leaderboard'));
export const Profile = lazy(() => import('./profile/Profile'));
export const Calculator = lazy(() => import('./calculator/Calculator'));
export const Events = lazy(() => import('./events/Events'));
export const MapPacks = lazy(() => import('./map-packs/MapPacks'));
export const Roulette = lazy(() => import('./roulette/Roulette'));
export const Rules = lazy(() => import('./rules/Rules'));
export const NotFound = lazy(() => import('./not-found/NotFound'));

export const Login = lazy(() => import('./auth/login/Login'));
export const Register = lazy(() => import('./auth/register/Register'));
export const ForgottenPassword = lazy(
  () => import('./auth/forgotten-password/ForgottenPassword'),
);
export const ProcessOAuth2 = lazy(
  () => import('./auth/process-oauth2/ProcessOAuth2'),
);
export const ProcessDiscordLink = lazy(
  () => import('./auth/process-discord-link/ProcessDiscordLink'),
);

export const ProfileSettings = lazy(
  () => import('./profile-settings/ProfileSettings'),
);
export const SubmitRecord = lazy(() => import('./submit-record/SubmitRecord'));

export const AdminRecords = lazy(() => import('./admin/records/AdminRecords'));
export const AdminDemons = lazy(() => import('./admin/demons/AdminDemons'));
export const AdminMapPacks = lazy(() => import('./admin/map-packs/AdminMapPacks'));
export const AdminTags = lazy(() => import('./admin/tags/AdminTags'));
export const AdminEvents = lazy(() => import('./admin/events/AdminEvents'));
export const AdminBadges = lazy(() => import('./admin/badges/AdminBadges'));
export const AdminClaims = lazy(() => import('./admin/claims/AdminClaims'));
export const AdminUsers = lazy(() => import('./admin/users/AdminUsers'));
