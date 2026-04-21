import React, {createContext, useContext, useState, useEffect} from 'react';
import type {UserAccount, UserProfile, ExerciseCompletion, MedicalStatus} from '@shared/data/userDatabase';
import {calcWeeklyStats} from '@shared/data/userDatabase';
import * as Storage from '../storage';
import {API_BASE_URL} from '../shared/constants/api';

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
  updateMedicalStatus: (status: MedicalStatus) => Promise<void>;
  addCompletion: (exerciseId: string, durationMinutes: number, sets?: Array<{setNumber: number; reps: number; weight?: number}>) => Promise<void>;
  removeCompletion: (exerciseId: string) => Promise<void>;
  checkTodayCompleted: (exerciseId: string) => boolean;
  getWeeklyStats: () => {daysActive: number; exercisesDone: number; minutesTotal: number};
  refreshCompletions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await Storage.getToken();
  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: `Bearer ${token}`} : {}),
      ...(options.headers ?? {}),
    },
  });
}

function buildAccount(data: {
  userId: string;
  email: string;
  profileComplete: boolean;
  createdAt: string;
}): UserAccount {
  return {
    id: data.userId,
    email: data.email,
    password: '',
    createdAt: data.createdAt,
    profileComplete: data.profileComplete,
  };
}

function buildProfile(data: Record<string, unknown>, userId: string): UserProfile {
  return {
    userId,
    firstName: (data.firstName as string) ?? '',
    lastName: (data.lastName as string) ?? '',
    age: (data.age as number) ?? 0,
    gender: (data.gender as UserProfile['gender']) ?? 'prefer_not_to_say',
    fitnessLevel: (data.fitnessLevel as UserProfile['fitnessLevel']) ?? 'beginner',
    goals: (data.goals as string[]) ?? [],
    healthConditions: (data.healthConditions as string[]) ?? [],
    dailyGoalMinutes: (data.dailyGoalMinutes as number) ?? 20,
    programExerciseIds: (data.programExerciseIds as string[]) ?? [],
    prescribedBy: (data.prescribedBy as string) ?? '',
    programType: (data.programType as string) ?? '',
    memberSince: (data.memberSince as string) ?? new Date().toISOString(),
    medicalStatus: (data.medicalStatus as MedicalStatus) ?? undefined,
  };
}

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [completions, setCompletions] = useState<ExerciseCompletion[]>([]);

  useEffect(() => {
    async function init() {
      const saved = await Storage.getSavedAccount();
      if (saved) {
        setAccount(saved);
        await Promise.all([
          loadProfile(saved.id),
          loadCompletions(saved.id),
        ]);
      }
      setIsLoading(false);
    }
    init();
  }, []);

  async function loadProfile(userId: string) {
    try {
      const res = await apiFetch('/api/profile');
      if (res.ok) {
        const data = await res.json();
        setProfile(buildProfile(data, userId));
      }
    } catch {}
  }

  async function loadCompletions(userId: string) {
    try {
      const res = await apiFetch(`/api/completions/${userId}`);
      if (res.ok) {
        const data: Array<{
          id: number;
          userId: string;
          exerciseId: string;
          completedAt: string;
          durationMinutes: number;
        }> = await res.json();
        setCompletions(
          data.map(c => ({
            id: String(c.id),
            userId: c.userId,
            exerciseId: c.exerciseId,
            completedAt: c.completedAt,
            durationMinutes: c.durationMinutes,
          })),
        );
      }
    } catch {}
  }

  async function login(email: string, password: string) {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password}),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return {success: false, error: (err as {message?: string}).message ?? 'Incorrect email or password.'};
      }
      const data = await res.json();
      const acc = buildAccount(data);
      await Storage.saveSession(data.token, acc);
      setAccount(acc);
      await Promise.all([loadProfile(acc.id), loadCompletions(acc.id)]);
      return {success: true};
    } catch {
      return {success: false, error: 'Could not connect to server.'};
    } finally {
      setIsLoading(false);
    }
  }

  async function logout() {
    await Storage.clearSession();
    setAccount(null);
    setProfile(null);
    setCompletions([]);
  }

  async function signup(email: string, password: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password}),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return {success: false, error: (err as {message?: string}).message ?? 'Signup failed.'};
      }
      const data = await res.json();
      const acc = buildAccount(data);
      await Storage.saveSession(data.token, acc);
      setAccount(acc);
      setProfile(null);
      setCompletions([]);
      return {success: true};
    } catch {
      return {success: false, error: 'Could not connect to server.'};
    }
  }

  async function saveProfile(p: UserProfile) {
    if (!account) {return;}
    const res = await apiFetch('/api/profile', {
      method: 'POST',
      body: JSON.stringify(p),
    });
    if (res.ok) {
      const data = await res.json();
      const updated = buildProfile(data, account.id);
      setProfile(updated);
      const updatedAccount = {...account, profileComplete: true};
      setAccount(updatedAccount);
      await Storage.updateSavedAccount({profileComplete: true});
    }
  }

  async function updateMedicalStatus(status: MedicalStatus) {
    if (!account) {return;}
    const res = await apiFetch('/api/profile/medical-status', {
      method: 'PATCH',
      body: JSON.stringify({medicalStatus: status}),
    });
    if (res.ok) {
      const data = await res.json();
      setProfile(buildProfile(data, account.id));
    }
  }

  async function updateProfile(updates: Partial<UserProfile>) {
    if (!account) {return;}
    const res = await apiFetch('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const data = await res.json();
      setProfile(buildProfile(data, account.id));
    }
  }

  async function addCompletion(exerciseId: string, durationMinutes: number, sets?: Array<{setNumber: number; reps: number; weight?: number}>) {
    if (!account) {return;}
    const completedAt = new Date().toISOString();
    try {
      const res = await apiFetch('/api/completions', {
        method: 'POST',
        body: JSON.stringify({
          userId: account.id,
          exerciseId,
          durationMinutes,
          completedAt,
          sets: sets ?? [],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setCompletions(prev => [
          ...prev,
          {
            id: String(data.id),
            userId: account.id,
            exerciseId,
            completedAt: data.completedAt,
            durationMinutes,
          },
        ]);
      }
    } catch {}
  }

  async function removeCompletion(exerciseId: string) {
    if (!account) {return;}
    try {
      await apiFetch(`/api/completions/${account.id}/${exerciseId}/today`, {
        method: 'DELETE',
      });
    } catch {}
    const today = new Date().toDateString();
    setCompletions(prev =>
      prev.filter(
        c =>
          !(
            c.exerciseId === exerciseId &&
            new Date(c.completedAt).toDateString() === today
          ),
      ),
    );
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
      await loadCompletions(account.id);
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
        updateMedicalStatus,
        addCompletion,
        removeCompletion,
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
