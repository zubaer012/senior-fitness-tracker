// Web localStorage storage layer.
// To migrate to Firebase: replace each function body with Firestore calls
// while keeping the same function signatures.

import type {
  UserAccount,
  UserProfile,
  ExerciseCompletion,
} from '@shared/data/userDatabase';
import { generateId } from '@shared/data/userDatabase';

const KEYS = {
  ACCOUNTS: 'sf_accounts',
  PROFILES: 'sf_profiles',
  COMPLETIONS: 'sf_completions',
  CURRENT_USER_ID: 'sf_current_user_id',
} as const;

// ─── helpers ────────────────────────────────────────────────────────────────

function load<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as T[];
  } catch {
    return [];
  }
}

function save<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── accounts ───────────────────────────────────────────────────────────────

export function createAccount(
  email: string,
  password: string,
): { success: boolean; error?: string; account?: UserAccount } {
  const accounts = load<UserAccount>(KEYS.ACCOUNTS);
  if (accounts.some(a => a.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: 'An account with that email already exists.' };
  }
  const account: UserAccount = {
    id: generateId(),
    email,
    password,
    createdAt: new Date().toISOString(),
    profileComplete: false,
  };
  save(KEYS.ACCOUNTS, [...accounts, account]);
  localStorage.setItem(KEYS.CURRENT_USER_ID, account.id);
  return { success: true, account };
}

export function loginAccount(
  email: string,
  password: string,
): { success: boolean; error?: string; account?: UserAccount } {
  const accounts = load<UserAccount>(KEYS.ACCOUNTS);
  const account = accounts.find(
    a => a.email.toLowerCase() === email.toLowerCase() && a.password === password,
  );
  if (!account) {
    return { success: false, error: 'Incorrect email or password.' };
  }
  localStorage.setItem(KEYS.CURRENT_USER_ID, account.id);
  return { success: true, account };
}

export function logoutAccount(): void {
  localStorage.removeItem(KEYS.CURRENT_USER_ID);
}

export function getCurrentUserId(): string | null {
  return localStorage.getItem(KEYS.CURRENT_USER_ID);
}

export function getAccountById(id: string): UserAccount | null {
  return load<UserAccount>(KEYS.ACCOUNTS).find(a => a.id === id) ?? null;
}

export function markProfileComplete(userId: string): void {
  const accounts = load<UserAccount>(KEYS.ACCOUNTS).map(a =>
    a.id === userId ? { ...a, profileComplete: true } : a,
  );
  save(KEYS.ACCOUNTS, accounts);
}

// ─── profiles ───────────────────────────────────────────────────────────────

export function saveProfile(profile: UserProfile): void {
  const profiles = load<UserProfile>(KEYS.PROFILES).filter(
    p => p.userId !== profile.userId,
  );
  save(KEYS.PROFILES, [...profiles, profile]);
  markProfileComplete(profile.userId);
}

export function getProfile(userId: string): UserProfile | null {
  return load<UserProfile>(KEYS.PROFILES).find(p => p.userId === userId) ?? null;
}

export function updateProfile(userId: string, updates: Partial<UserProfile>): void {
  const profiles = load<UserProfile>(KEYS.PROFILES).map(p =>
    p.userId === userId ? { ...p, ...updates } : p,
  );
  save(KEYS.PROFILES, profiles);
}

// ─── completions ─────────────────────────────────────────────────────────────

export function addCompletion(
  userId: string,
  exerciseId: string,
  durationMinutes: number,
): ExerciseCompletion {
  const completion: ExerciseCompletion = {
    id: generateId(),
    userId,
    exerciseId,
    completedAt: new Date().toISOString(),
    durationMinutes,
  };
  const all = load<ExerciseCompletion>(KEYS.COMPLETIONS);
  save(KEYS.COMPLETIONS, [...all, completion]);
  return completion;
}

export function getCompletions(userId: string): ExerciseCompletion[] {
  return load<ExerciseCompletion>(KEYS.COMPLETIONS).filter(
    c => c.userId === userId,
  );
}

export function isTodayCompleted(userId: string, exerciseId: string): boolean {
  const today = new Date().toDateString();
  return getCompletions(userId).some(
    c =>
      c.exerciseId === exerciseId &&
      new Date(c.completedAt).toDateString() === today,
  );
}

export function removeCompletion(userId: string, exerciseId: string): void {
  const today = new Date().toDateString();
  const all = load<ExerciseCompletion>(KEYS.COMPLETIONS);

  const updated = all.filter(c => {
    const isSameUser = c.userId === userId;
    const isSameExercise = c.exerciseId === exerciseId;
    const isToday = new Date(c.completedAt).toDateString() === today;

    return !(isSameUser && isSameExercise && isToday);
  });

  save(KEYS.COMPLETIONS, updated);
}