export const BASE_API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
export const IS_PRODUCTION = import.meta.env.MODE === 'production';
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'support@bgdl.bg';
export const DISCORD_INVITE_URL =
  import.meta.env.VITE_DISCORD_INVITE_URL || 'https://discord.gg/gdbgc';
