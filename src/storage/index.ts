// Mobile AsyncStorage layer — mirrors web/src/lib/storage.ts.
// To migrate to Firebase: replace each function body with Firestore calls.

import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  UserAccount,
  UserProfile,
  ExerciseCompletion,
} from '@shared/data/userDatabase';
import {generateId} from '@shared/data/userDatabase';

const KEYS = {
  ACCOUNTS: 'sf_accounts',
  PROFILES: 'sf_profiles',
  COMPLETIONS: 'sf_completions',
  CURRENT_USER_ID: 'sf_current_user_id',
} as const;

// ─── helpers ────────────────────────────────────────────────────────────────

async function load<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

async function save<T>(key: string, data: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

// ─── accounts ───────────────────────────────────────────────────────────────

export async function createAccount(
  email: string,
  password: string,
): Promise<{success: boolean; error?: string; account?: UserAccount}> {
  const accounts = await load<UserAccount>(KEYS.ACCOUNTS);
  if (accounts.some(a => a.email.toLowerCase() === email.toLowerCase())) {
    return {success: false, error: 'An account with that email already exists.'};
  }
  const account: UserAccount = {
    id: generateId(),
    email,
    password,
    createdAt: new Date().toISOString(),
    profileComplete: false,
  };
  await save(KEYS.ACCOUNTS, [...accounts, account]);
  await AsyncStorage.setItem(KEYS.CURRENT_USER_ID, account.id);
  return {success: true, account};
}

export async function loginAccount(
  email: string,
  password: string,
): Promise<{success: boolean; error?: string; account?: UserAccount}> {
  const accounts = await load<UserAccount>(KEYS.ACCOUNTS);
  const account = accounts.find(
    a =>
      a.email.toLowerCase() === email.toLowerCase() &&
      a.password === password,
  );
  if (!account) {
    return {success: false, error: 'Incorrect email or password.'};
  }
  await AsyncStorage.setItem(KEYS.CURRENT_USER_ID, account.id);
  return {success: true, account};
}

export async function logoutAccount(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.CURRENT_USER_ID);
}

export async function getCurrentUserId(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.CURRENT_USER_ID);
}

export async function getAccountById(id: string): Promise<UserAccount | null> {
  const accounts = await load<UserAccount>(KEYS.ACCOUNTS);
  return accounts.find(a => a.id === id) ?? null;
}

export async function markProfileComplete(userId: string): Promise<void> {
  const accounts = (await load<UserAccount>(KEYS.ACCOUNTS)).map(a =>
    a.id === userId ? {...a, profileComplete: true} : a,
  );
  await save(KEYS.ACCOUNTS, accounts);
}

// ─── profiles ───────────────────────────────────────────────────────────────

export async function saveProfile(profile: UserProfile): Promise<void> {
  const profiles = (await load<UserProfile>(KEYS.PROFILES)).filter(
    p => p.userId !== profile.userId,
  );
  await save(KEYS.PROFILES, [...profiles, profile]);
  await markProfileComplete(profile.userId);
}

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const profiles = await load<UserProfile>(KEYS.PROFILES);
  return profiles.find(p => p.userId === userId) ?? null;
}

export async function updateProfile(
  userId: string,
  updates: Partial<UserProfile>,
): Promise<void> {
  const profiles = (await load<UserProfile>(KEYS.PROFILES)).map(p =>
    p.userId === userId ? {...p, ...updates} : p,
  );
  await save(KEYS.PROFILES, profiles);
}

// ─── completions ─────────────────────────────────────────────────────────────

export async function addCompletion(
  userId: string,
  exerciseId: string,
  durationMinutes: number,
): Promise<ExerciseCompletion> {
  const completion: ExerciseCompletion = {
    id: generateId(),
    userId,
    exerciseId,
    completedAt: new Date().toISOString(),
    durationMinutes,
  };
  const all = await load<ExerciseCompletion>(KEYS.COMPLETIONS);
  await save(KEYS.COMPLETIONS, [...all, completion]);
  return completion;
}

export async function getCompletions(
  userId: string,
): Promise<ExerciseCompletion[]> {
  const all = await load<ExerciseCompletion>(KEYS.COMPLETIONS);
  return all.filter(c => c.userId === userId);
}

export async function isTodayCompleted(
  userId: string,
  exerciseId: string,
): Promise<boolean> {
  const today = new Date().toDateString();
  const completions = await getCompletions(userId);
  return completions.some(
    c =>
      c.exerciseId === exerciseId &&
      new Date(c.completedAt).toDateString() === today,
  );
}
