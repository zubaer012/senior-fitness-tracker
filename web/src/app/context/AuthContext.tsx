import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { UserAccount, UserProfile, ExerciseCompletion } from '@shared/data/userDatabase';
import { calcWeeklyStats } from '@shared/data/userDatabase';
import {
  createAccount,
  loginAccount,
  logoutAccount,
  getCurrentUserId,
  getAccountById,
  getProfile,
  saveProfile as storageSaveProfile,
  updateProfile as storageUpdateProfile,
  addCompletion as storageAddCompletion,
  removeCompletion as storageRemoveCompletion,
  getCompletions,
  isTodayCompleted,
} from '@/lib/storage';

interface AuthContextType {
  account: UserAccount | null;
  profile: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  signup: (email: string, password: string) => { success: boolean; error?: string };
  saveProfile: (profile: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addCompletion: (exerciseId: string, durationMinutes: number) => void;
  removeCompletion: (exerciseId: string) => void;
  isTodayCompleted: (exerciseId: string) => boolean;
  getWeeklyStats: () => { daysActive: number; exercisesDone: number; minutesTotal: number };
  completions: ExerciseCompletion[];
  refreshCompletions: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [completions, setCompletions] = useState<ExerciseCompletion[]>([]);

  useEffect(() => {
    const userId = getCurrentUserId();
    if (userId) {
      const acc = getAccountById(userId);
      if (acc) {
        setAccount(acc);
        setProfile(getProfile(userId));
        setCompletions(getCompletions(userId));
      }
    }
    setIsLoading(false);
  }, []);

  function login(email: string, password: string) {
    const result = loginAccount(email, password);
    if (result.success && result.account) {
      setAccount(result.account);
      setProfile(getProfile(result.account.id));
      setCompletions(getCompletions(result.account.id));
    }
    return { success: result.success, error: result.error };
  }

  function logout() {
    logoutAccount();
    setAccount(null);
    setProfile(null);
    setCompletions([]);
  }

  function signup(email: string, password: string) {
    const result = createAccount(email, password);
    if (result.success && result.account) {
      setAccount(result.account);
      setProfile(null);
      setCompletions([]);
    }
    return { success: result.success, error: result.error };
  }

  function saveProfile(p: UserProfile) {
    storageSaveProfile(p);
    setProfile(p);
    // Refresh account to get profileComplete = true
    if (account) {
      const updated = getAccountById(account.id);
      if (updated) setAccount(updated);
    }
  }

  function updateProfile(updates: Partial<UserProfile>) {
    if (!account) return;
    storageUpdateProfile(account.id, updates);
    setProfile(prev => (prev ? { ...prev, ...updates } : prev));
  }

  function addCompletion(exerciseId: string, durationMinutes: number) {
    if (!account) return;
    const c = storageAddCompletion(account.id, exerciseId, durationMinutes);
    setCompletions(prev => [...prev, c]);
  }

  function removeCompletion(exerciseId: string) {
    if (!account) return;

    storageRemoveCompletion(account.id, exerciseId);

    const today = new Date().toDateString();
    setCompletions(prev => prev.filter(c =>
      !(c.exerciseId === exerciseId && new Date(c.completedAt).toDateString() === today)
    ));
  }

  function checkTodayCompleted(exerciseId: string): boolean {
    if (!account) return false;
    return isTodayCompleted(account.id, exerciseId);
  }

  function getWeeklyStats() {
    return calcWeeklyStats(completions);
  }

  function refreshCompletions() {
    if (account) setCompletions(getCompletions(account.id));
  }

  return (
    <AuthContext.Provider
      value={{
        account,
        profile,
        isLoading,
        login,
        logout,
        signup,
        saveProfile,
        updateProfile,
        addCompletion,
        removeCompletion,
        isTodayCompleted: checkTodayCompleted,
        getWeeklyStats,
        completions,
        refreshCompletions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
