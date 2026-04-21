// Local user database — structured to mirror Firestore documents.
// To migrate: replace storage calls with Firestore collection queries.

export interface UserAccount {
  id: string;
  email: string;
  // NOTE: plaintext for local dev; hash before migrating to Firebase Auth
  password: string;
  createdAt: string;
  profileComplete: boolean;
}

export type MedicalStatus = 'not_required' | 'required' | 'cleared';

export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  age: number;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced';
  goals: string[];
  healthConditions: string[];
  dailyGoalMinutes: number;
  programExerciseIds: string[];
  prescribedBy: string;
  programType: string;
  memberSince: string;
  medicalStatus?: MedicalStatus;
}

export interface ExerciseCompletion {
  id: string;
  userId: string;
  exerciseId: string;
  completedAt: string; // ISO 8601
  durationMinutes: number;
}

export type FitnessLevel = UserProfile['fitnessLevel'];

export const GOAL_OPTIONS = [
  'Improve balance and prevent falls',
  'Increase leg and arm strength',
  'Maintain flexibility and mobility',
  'Build confidence in daily activities',
  'Reduce pain and discomfort',
  'Improve cardiovascular health',
  'Weight management',
];

export const HEALTH_CONDITIONS = [
  'Heart condition',
  'Diabetes',
  'Arthritis',
  'Osteoporosis',
  'Balance issues',
  'High blood pressure',
  'None of the above',
];

/** Auto-assign a starter program based on fitness level */
export function getDefaultProgram(fitnessLevel: FitnessLevel): string[] {
  switch (fitnessLevel) {
    case 'beginner':
      return ['ce-1', 'ce-2', 'ce-3', 'ce-4', 'ce-5'];
    case 'intermediate':
      return ['ce-1', 'ce-3', 'ba-1', 'ba-2', 'fl-1'];
    case 'advanced':
      return ['ba-1', 'fl-1', 'st-1', 'st-2', 'st-3'];
  }
}

export function getProgramType(fitnessLevel: FitnessLevel): string {
  switch (fitnessLevel) {
    case 'beginner':
      return 'Gentle Mobility & Chair Exercises';
    case 'intermediate':
      return 'Balance & Flexibility Training';
    case 'advanced':
      return 'Strength & Conditioning';
  }
}

/** Calculate weekly stats from completions */
export function calcWeeklyStats(completions: ExerciseCompletion[]): {
  daysActive: number;
  exercisesDone: number;
  minutesTotal: number;
} {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay()); // Sunday
  weekStart.setHours(0, 0, 0, 0);

  const thisWeek = completions.filter(
    c => new Date(c.completedAt) >= weekStart,
  );

  const days = new Set(
    thisWeek.map(c => new Date(c.completedAt).toDateString()),
  );

  return {
    daysActive: days.size,
    exercisesDone: thisWeek.length,
    minutesTotal: thisWeek.reduce((sum, c) => sum + c.durationMinutes, 0),
  };
}

/** Generate a random unique ID */
export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
