import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, Exercise } from '../types';
import {
  Timer,
  CheckCircle2,
  Dumbbell,
  ChevronRight,
} from 'lucide-react-native';
import { getExercisesByIds } from '@shared/data/exercises';
import { useAuth } from '../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const STORAGE_KEY = '@my_daily_program';

export default function MyProgramScreen() {
  const navigation = useNavigation<NavProp>();
  // Added removeCompletion from useAuth
  const { profile, checkTodayCompleted, addCompletion, removeCompletion } = useAuth();

  const [exercisesState, setExercisesState] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    const loadExercises = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          setExercisesState(JSON.parse(saved));
        } else {
          const exercises = getExercisesByIds(profile.programExerciseIds).map(
            ex => ({
              ...ex,
              completed: checkTodayCompleted(ex.id),
            }),
          );
          setExercisesState(exercises);
        }
      } catch (e) {
        console.error('Failed to load exercises', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadExercises();
  }, [profile]);

  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(exercisesState));
    }
  }, [exercisesState, isLoading]);

  // Updated toggle logic to match the Web version's persistence
  const handleToggle = (id: string) => {
    setExercisesState(prev =>
      prev.map(ex => {
        if (ex.id !== id) return ex;
        const nowCompleted = !ex.completed;

        if (nowCompleted) {
          const durationMinutes = parseInt(ex.duration, 10) || 0;
          addCompletion(id, durationMinutes);
        } else {
          // Now handles unmarking completion persistently
          removeCompletion(id);
        }

        return { ...ex, completed: nowCompleted };
      }),
    );
  };

  const totalMinutes = exercisesState.reduce(
    (acc, ex) => acc + parseInt(ex.duration, 10),
    0,
  );
  const completedCount = exercisesState.filter(ex => ex.completed).length;

  if (!profile || isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Program Header */}
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>Your Daily Program</Text>
        <Text style={styles.headerSubtitle}>{profile.programType}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Timer size={28} color="#BFDBFE" />
            <View>
              <Text style={styles.statLabel}>Total Time</Text>
              <Text style={styles.statValue}>{totalMinutes} minutes</Text>
            </View>
          </View>
          <View style={styles.statItem}>
            <CheckCircle2 size={28} color="#BFDBFE" />
            <View>
              <Text style={styles.statLabel}>Completed</Text>
              <Text style={styles.statValue}>
                {completedCount}/{exercisesState.length}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Exercise List */}
      <View style={styles.programHeader}>
        <View style={styles.playButton}>
          <ChevronRight size={16} color="white" />
        </View>
        <Text style={styles.sectionTitle}>Today's Exercises</Text>
      </View>

      {exercisesState.map(exercise => (
        <TouchableOpacity
          key={exercise.id}
          style={[
            styles.exerciseCard,
            exercise.completed ? styles.completedCard : styles.pendingCard,
          ]}
          onPress={() =>
            navigation.navigate('ExerciseDetail', {
              exerciseId: exercise.id,
            })
          }
          activeOpacity={0.8}
        >
          <View style={styles.exerciseRow}>
            {/* Custom Circular Checkbox similar to Web */}
            <TouchableOpacity
              onPress={() => handleToggle(exercise.id)}
              style={[
                styles.customCheck,
                exercise.completed ? styles.checkCircleActive : styles.checkCircleInactive
              ]}
            >
              {exercise.completed && (
                <CheckCircle2 size={24} color="#FFFFFF" />
              )}
            </TouchableOpacity>

            <View style={styles.exerciseInfo}>
              <Text style={[styles.exerciseName, exercise.completed && styles.textCompleted]}>
                {exercise.name}
              </Text>
              <View style={styles.badgeRow}>
                <View style={[styles.badge, styles.blueBadge]}>
                  <Text style={[styles.badgeText, { color: '#1D4ED8' }]}>{exercise.duration}</Text>
                </View>
                <View style={[styles.badge, styles.purpleBadge]}>
                  <Text style={[styles.badgeText, { color: '#6D28D9' }]}>{exercise.difficulty}</Text>
                </View>
                <View style={[styles.badge, styles.orangeBadge]}>
                  <Text style={[styles.badgeText, { color: '#C2410C' }]}>{exercise.bodyPart}</Text>
                </View>
              </View>
            </View>
            <ChevronRight size={24} color="#9CA3AF" />
          </View>
        </TouchableOpacity>
      ))}

      {/* Encouragement matching Web logic */}
      {completedCount === exercisesState.length && exercisesState.length > 0 ? (
        <View style={styles.encourageBoxComplete}>
          <View style={styles.encourageRow}>
            <Text style={styles.encourageTextComplete}>
              🎉 Amazing! You've completed all exercises for today!
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.encourageBox}>
          <View style={styles.encourageRow}>
            <Dumbbell size={24} color="#92400E" />
            <Text style={styles.encourageText}>
              💪 Keep it up! Every exercise counts toward your health goals.
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ... (previous styles)
  customCheck: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleActive: {
    backgroundColor: '#22C55E',
    borderColor: '#16A34A',
  },
  checkCircleInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D1D5DB',
  },
  // ... (rest of styles updated to match the bold web aesthetic)
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { padding: 20, paddingBottom: 32 },
  headerCard: {
    backgroundColor: '#2563EB',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    borderWidth: 4,
    borderColor: '#1D4ED8',
  },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  headerSubtitle: { fontSize: 20, color: '#BFDBFE', marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 24 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statLabel: { fontSize: 16, color: '#BFDBFE' },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
  programHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  playButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#2563EB', justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  exerciseCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 12, borderWidth: 4 },
  completedCard: { borderColor: '#86EFAC', backgroundColor: '#F0FDF4' },
  pendingCard: { borderColor: '#E5E7EB' },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  textCompleted: { color: '#9CA3AF' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  blueBadge: { backgroundColor: '#DBEAFE' },
  purpleBadge: { backgroundColor: '#EDE9FE' },
  orangeBadge: { backgroundColor: '#FFEDD5' },
  badgeText: { fontSize: 14, fontWeight: '700' },
  encourageBox: { backgroundColor: '#FEFCE8', borderRadius: 20, padding: 24, marginTop: 8, borderWidth: 4, borderColor: '#FDE047' },
  encourageBoxComplete: { backgroundColor: '#22C55E', borderRadius: 20, padding: 24, marginTop: 8, borderWidth: 4, borderColor: '#16A34A' },
  encourageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  encourageText: { fontSize: 18, fontWeight: '700', color: '#854D0E', textAlign: 'center' },
  encourageTextComplete: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', textAlign: 'center' },
});