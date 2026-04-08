import React, {createContext, useContext, useState, useEffect} from 'react';
import type {UserAccount, UserProfile, ExerciseCompletion} from '@shared/data/userDatabase';
import {calcWeeklyStats} from '@shared/data/userDatabase';
import * as Storage from '../storage';

interface AuthContextType {
  account: UserAccount | null;
  profile: UserProfile | null;
  isLoading: boolean;
  completions: ExerciseCompletion[];
  login: (email: string, password: string) => Promise<{success: boolean; error?: string}>;
  logout: () => Promise<void>;
  signup: (email: string, password: string) => Promise<{success: boolean; error?: string}>;
  saveProfile: (profile: UserProfile) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  addCompletion: (exerciseId: string, durationMinutes: number) => Promise<void>;
  checkTodayCompleted: (exerciseId: string) => boolean;
  getWeeklyStats: () => {daysActive: number; exercisesDone: number; minutesTotal: number};
  refreshCompletions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [completions, setCompletions] = useState<ExerciseCompletion[]>([]);

  useEffect(() => {
    async function init() {
      const userId = await Storage.getCurrentUserId();
      if (userId) {
        const acc = await Storage.getAccountById(userId);
        if (acc) {
          setAccount(acc);
          setProfile(await Storage.getProfile(userId));
          setCompletions(await Storage.getCompletions(userId));
        }
      }
      setIsLoading(false);
    }
    init();
  }, []);

  async function login(email: string, password: string) {
    const result = await Storage.loginAccount(email, password);
    if (result.success && result.account) {
      setAccount(result.account);
      setProfile(await Storage.getProfile(result.account.id));
      setCompletions(await Storage.getCompletions(result.account.id));
    }
    return {success: result.success, error: result.error};
  }

  async function logout() {
    await Storage.logoutAccount();
    setAccount(null);
    setProfile(null);
    setCompletions([]);
  }

  async function signup(email: string, password: string) {
    const result = await Storage.createAccount(email, password);
    if (result.success && result.account) {
      setAccount(result.account);
      setProfile(null);
      setCompletions([]);
    }
    return {success: result.success, error: result.error};
  }

  async function saveProfile(p: UserProfile) {
    await Storage.saveProfile(p);
    setProfile(p);
    if (account) {
      const updated = await Storage.getAccountById(account.id);
      if (updated) {
        setAccount(updated);
      }
    }
  }

  async function updateProfile(updates: Partial<UserProfile>) {
    if (!account) {return;}
    await Storage.updateProfile(account.id, updates);
    setProfile(prev => (prev ? {...prev, ...updates} : prev));
  }

  async function addCompletion(exerciseId: string, durationMinutes: number) {
    if (!account) {return;}
    const c = await Storage.addCompletion(account.id, exerciseId, durationMinutes);
    setCompletions(prev => [...prev, c]);
  }

  function checkTodayCompleted(exerciseId: string): boolean {
    const today = new Date().toDateString();
    return completions.some(
      c =>
        c.exerciseId === exerciseId &&
        new Date(c.completedAt).toDateString() === today,
    );
  }

  function getWeeklyStats() {
    return calcWeeklyStats(completions);
  }

  async function refreshCompletions() {
    if (account) {
      setCompletions(await Storage.getCompletions(account.id));
    }
  }

  return (
    <AuthContext.Provider
      value={{
        account,
        profile,
        isLoading,
        completions,
        login,
        logout,
        signup,
        saveProfile,
        updateProfile,
        addCompletion,
        checkTodayCompleted,
        getWeeklyStats,
        refreshCompletions,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
