import path from 'node:path';
import dotenv from 'dotenv';

// Load variables from a local `.env` file when present. Real environment variables
// (for example GitHub Actions secrets) always take precedence over the file.
dotenv.config({ quiet: true });

function readRequired(name: string, hint: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable "${name}". ${hint}`);
  }
  return value;
}

/**
 * Typed, centralised access to runtime configuration.
 * Secrets are read lazily so commands that do not need them (e.g. `--list`) still work.
 */
export const env = {
  baseUrl: process.env.BASE_URL?.trim() || 'https://www.saucedemo.com',
  isCI: Boolean(process.env.CI),
  get password(): string {
    return readRequired(
      'SAUCE_PASSWORD',
      'Copy .env.example to .env and set it locally, or add the SAUCE_PASSWORD secret in CI.',
    );
  },
};

/** Where the authenticated browser session is stored by the setup project. */
export const STORAGE_STATE = path.join(__dirname, '..', '..', '.auth', 'standard-user.json');
