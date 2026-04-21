export interface Exercise {
  id: string;
  name: string;
  duration: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  bodyPart: string;
  completed?: boolean;
  description?: string;
  steps?: string[];
  benefits?: string[];
  tips?: string[];
  category?: string;
}

export type RootStackParamList = {
  // Auth screens
  Login: undefined;
  Signup: undefined;
  Onboarding: undefined;
  MedicalClearance: undefined;
  // Main app
  MainTabs: undefined;
  ExerciseDetail: {exerciseId: string};
  CategoryExercises: {categoryId: string; categoryName: string; color: string};
  TagExercises: {tag: string};
  VideoUpload: undefined;
};

export type TabParamList = {
  Home: undefined;
  MyProgram: undefined;
  ExerciseLibrary: undefined;
  VideoLibrary: undefined;
  Profile: undefined;
};
