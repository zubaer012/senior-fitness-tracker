import type { UserAccount } from '@shared/data/userDatabase';

const KEYS = {
  JWT_TOKEN: 'sf_jwt_token',
  USER: 'sf_user',
} as const;

export function saveSession(token: string, account: UserAccount): void {
  localStorage.setItem(KEYS.JWT_TOKEN, token);
  localStorage.setItem(KEYS.USER, JSON.stringify(account));
}

export function getToken(): string | null {
  return localStorage.getItem(KEYS.JWT_TOKEN);
}

export function getSavedAccount(): UserAccount | null {
  const raw = localStorage.getItem(KEYS.USER);
  return raw ? JSON.parse(raw) : null;
}

export function updateSavedAccount(updates: Partial<UserAccount>): void {
  const account = getSavedAccount();
  if (account) {
    localStorage.setItem(KEYS.USER, JSON.stringify({ ...account, ...updates }));
  }
}

export function clearSession(): void {
  localStorage.removeItem(KEYS.JWT_TOKEN);
  localStorage.removeItem(KEYS.USER);
}
