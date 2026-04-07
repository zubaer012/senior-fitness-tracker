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
  MainTabs: undefined;
  ExerciseDetail: {exerciseId: string};
  CategoryExercises: {categoryId: string; categoryName: string; color: string};
  TagExercises: {tag: string};
};

export type TabParamList = {
  Home: undefined;
  MyProgram: undefined;
  ExerciseLibrary: undefined;
  Profile: undefined;
};
