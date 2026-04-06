// Local user data — structured to mirror a Firestore user document.
// To migrate: replace this export with a Firestore `getDoc` call on
// `users/{uid}` and return the same shape.

export interface UserRecord {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  memberSince: string;
  prescribedBy: string;
  programType: string;
  programDuration: string;
  frequency: string;
  dailyGoalMinutes: number;
  goals: string[];
  // IDs of exercises in the user's daily program (in order)
  programExerciseIds: string[];
}

export const currentUser: UserRecord = {
  id: 'user-1',
  firstName: 'Margaret',
  lastName: 'Johnson',
  age: 72,
  memberSince: '2024',
  prescribedBy: 'Dr. Sarah Smith',
  programType: 'Gentle Mobility & Strength',
  programDuration: '12 weeks (Week 3 of 12)',
  frequency: '5 days per week',
  dailyGoalMinutes: 20,
  goals: [
    'Improve balance and prevent falls',
    'Increase leg and arm strength',
    'Maintain flexibility and mobility',
    'Build confidence in daily activities',
  ],
  programExerciseIds: ['ce-1', 'ce-2', 'ce-3', 'st-1', 'fl-2'],
};
