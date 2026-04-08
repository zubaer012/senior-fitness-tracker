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
  Square,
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
  const { profile, checkTodayCompleted, addCompletion } = useAuth();

  const [exercisesState, setExercisesState] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load exercises on mount, once profile is available
  useEffect(() => {
    if (!profile) return;

    const loadExercises = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          setExercisesState(JSON.parse(saved));
        } else {
          // Build from profile's program with auth-tracked completion state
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

  // Persist to AsyncStorage whenever state changes
  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(exercisesState));
    }
  }, [exercisesState, isLoading]);

  // Toggle completion — also records in auth context when marking complete
  const handleToggle = (id: string) => {
    setExercisesState(prev =>
      prev.map(ex => {
        if (ex.id !== id) return ex;
        const nowCompleted = !ex.completed;
        if (nowCompleted) {
          const durationMinutes = parseInt(ex.duration, 10) || 0;
          addCompletion(id, durationMinutes);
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
        <TouchableOpacity style={styles.playButton}>
          <ChevronRight size={16} color="white" />
        </TouchableOpacity>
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
            <TouchableOpacity
              onPress={() => handleToggle(exercise.id)}
              style={styles.checkTouchTarget}
            >
              {exercise.completed ? (
                <CheckCircle2 size={32} color="#22C55E" />
              ) : (
                <Square size={32} color="#D1D5DB" />
              )}
            </TouchableOpacity>

            <View style={styles.exerciseInfo}>
              <Text
                style={[
                  styles.exerciseName,
                  exercise.completed && styles.textCompleted,
                ]}
              >
                {exercise.name}
              </Text>
              <View style={styles.badgeRow}>
                <View style={[styles.badge, styles.blueBadge]}>
                  <Text style={[styles.badgeText, { color: '#1D4ED8' }]}>
                    {exercise.duration}
                  </Text>
                </View>
                <View style={[styles.badge, styles.purpleBadge]}>
                  <Text style={[styles.badgeText, { color: '#6D28D9' }]}>
                    {exercise.difficulty}
                  </Text>
                </View>
                <View style={[styles.badge, styles.orangeBadge]}>
                  <Text style={[styles.badgeText, { color: '#C2410C' }]}>
                    {exercise.bodyPart}
                  </Text>
                </View>
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </TouchableOpacity>
      ))}

      {/* Encouragement */}
      {completedCount === exercisesState.length && exercisesState.length > 0 ? (
        <View style={styles.encourageBoxComplete}>
          <View style={styles.encourageRow}>
            <Dumbbell size={24} color="#16A34A" />
            <Text style={styles.encourageTextComplete}>
              Great job! You completed your daily program!
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.encourageBox}>
          <View style={styles.encourageRow}>
            <Dumbbell size={24} color="#92400E" />
            <Text style={styles.encourageText}>
              Great progress! Keep up the excellent work!
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  headerCard: {
    backgroundColor: '#2563EB',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    borderWidth: 3,
    borderColor: '#1D4ED8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 20,
    color: '#BFDBFE',
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statLabel: {
    fontSize: 16,
    color: '#BFDBFE',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  completedCard: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
  },
  pendingCard: {
    borderColor: '#E5E7EB',
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  textCompleted: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  checkTouchTarget: {
    padding: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  blueBadge: {
    backgroundColor: '#DBEAFE',
  },
  purpleBadge: {
    backgroundColor: '#EDE9FE',
  },
  orangeBadge: {
    backgroundColor: '#FFEDD5',
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chevron: {
    fontSize: 32,
    color: '#9CA3AF',
    fontWeight: '300',
  },
  encourageBox: {
    backgroundColor: '#FEFCE8',
    borderRadius: 20,
    padding: 24,
    marginTop: 8,
    borderWidth: 3,
    borderColor: '#FDE047',
  },
  encourageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  encourageText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  encourageBoxComplete: {
    backgroundColor: '#22C55E',
    borderRadius: 20,
    padding: 24,
    marginTop: 8,
    borderWidth: 3,
    borderColor: '#16A34A',
  },
  encourageTextComplete: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFF',
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 50,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  programHeader: {
    flexDirection: 'row',
    gap: 8,
  },
});
