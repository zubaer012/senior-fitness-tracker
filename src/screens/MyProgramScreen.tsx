import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
<<<<<<< HEAD
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import {
  Timer,
  CheckCircle2,
  Square,
  Dumbbell,
  ChevronRight,
} from 'lucide-react-native';
import { currentUser } from '@shared/data/user';
import { getExercisesByIds } from '@shared/data/exercises';
import AsyncStorage from '@react-native-async-storage/async-storage';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

// TEMPORARY STORAGE_KEY
const STORAGE_KEY = '@my_daily_program';

// Load program exercises from local DB in the order defined on the user record.
// The first two are pre-marked completed; the rest are pending.
// In a real app, completion state would come from a user-progress Firestore document.
const programExercises = getExercisesByIds(currentUser.programExerciseIds).map(
  (ex, index) => ({ ...ex, completed: index < 2 }),
);

=======
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import {Timer, CheckCircle2, Square, Dumbbell} from 'lucide-react-native';
import {getExercisesByIds} from '@shared/data/exercises';
import {useAuth} from '../context/AuthContext';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

>>>>>>> 253b8546e679ee19a3bcd488fcaf5fb503e6a1fc
export default function MyProgramScreen() {
  const navigation = useNavigation<NavProp>();
  const {profile, checkTodayCompleted} = useAuth();

  if (!profile) {return null;}

  const programExercises = getExercisesByIds(profile.programExerciseIds).map(ex => ({
    ...ex,
    completed: checkTodayCompleted(ex.id),
  }));

  const totalMinutes = programExercises.reduce(
    (acc, ex) => acc + parseInt(ex.duration, 10),
    0,
  );
  const completedCount = programExercises.filter(ex => ex.completed).length;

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
              <Text style={styles.statLabel}>Completed Today</Text>
              <Text style={styles.statValue}>
                {completedCount}/{programExercises.length}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Exercise List */}
      <Text style={styles.sectionTitle}>Today's Exercises</Text>
      {programExercises.map(exercise => (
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
            {exercise.completed ? (
              <CheckCircle2 size={28} color="#22C55E" />
            ) : (
              <Square size={28} color="#D1D5DB" />
            )}
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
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
      <View style={styles.encourageBox}>
        <View style={styles.encourageRow}>
          <Dumbbell size={24} color="#92400E" />
          <Text style={styles.encourageText}>
            {completedCount === programExercises.length && programExercises.length > 0
              ? 'Amazing! All exercises done for today! 🎉'
              : 'Keep it up! Every exercise counts toward your health!'}
          </Text>
        </View>
      </View>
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
    fontSize: 18,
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
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
});
