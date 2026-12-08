import { env } from '../config/env';

export interface Credentials {
  username: string;
  password: string;
}

/** Test accounts provided by the Sauce Demo application. */
export const USERNAMES = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
} as const;

export type UserKey = keyof typeof USERNAMES;

/** Builds valid credentials for a known account; the password comes from the environment. */
export function credentialsFor(user: UserKey): Credentials {
  return { username: USERNAMES[user], password: env.password };
}

/** Credentials that must be rejected by the application. */
export const INVALID_CREDENTIALS = {
  wrongPassword: { username: USERNAMES.standard, password: 'not-the-right-password' },
  unknownUser: { username: 'unknown_user', password: 'any-password' },
} as const satisfies Record<string, Credentials>;
