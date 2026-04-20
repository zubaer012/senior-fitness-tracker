import AsyncStorage from '@react-native-async-storage/async-storage';
import type {UserAccount} from '@shared/data/userDatabase';

const KEYS = {
  JWT_TOKEN: 'sf_jwt_token',
  USER: 'sf_user',
} as const;

export async function saveSession(token: string, account: UserAccount): Promise<void> {
  await AsyncStorage.multiSet([
    [KEYS.JWT_TOKEN, token],
    [KEYS.USER, JSON.stringify(account)],
  ]);
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.JWT_TOKEN);
}

export async function getSavedAccount(): Promise<UserAccount | null> {
  const raw = await AsyncStorage.getItem(KEYS.USER);
  return raw ? JSON.parse(raw) : null;
}

export async function updateSavedAccount(updates: Partial<UserAccount>): Promise<void> {
  const account = await getSavedAccount();
  if (account) {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify({...account, ...updates}));
  }
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.JWT_TOKEN, KEYS.USER]);
}
