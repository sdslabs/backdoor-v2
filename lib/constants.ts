export const ENVIROMENT = process.env.NODE_ENV;

const publicOrigin =
  ENVIROMENT === 'development'
    ? process.env.NEXT_PUBLIC_BACKEND_URI_DEV
    : process.env.NEXT_PUBLIC_BACKEND_URI_PROD;

export const BASE_URL =
  (typeof window === 'undefined' && process.env.HYDRA_ORIGIN) ||
  publicOrigin ||
  '';
export const API_BASE_URL = BASE_URL + '/api';

/** Set on login; read server-side in `getCurrentUser`. */
export const SESSION_USERNAME_COOKIE = 'username';

export const LEADERBOARD_TABLE_PAGE_LIMIT = 25;
export const USERS_TABLE_PAGE_LIMIT = 15;
export const SUBMISSIONS_TABLE_PAGE_LIMIT = 10;
export const CHALLENGE_SUBMISSIONS_TABLE_PAGE_LIMIT = 10;
