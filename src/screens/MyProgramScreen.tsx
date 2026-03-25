import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RootStackParamList, Exercise} from '../types';
import Ionicons from 'react-native-vector-icons/Ionicons';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const exercises: Exercise[] = [
  {
    id: '1',
    name: 'Seated Marching',
    duration: '5 minutes',
    completed: true,
    difficulty: 'Easy',
    bodyPart: 'Legs',
  },
  {
    id: '2',
    name: 'Arm Circles',
    duration: '3 minutes',
    completed: true,
    difficulty: 'Easy',
    bodyPart: 'Arms',
  },
  {
    id: '3',
    name: 'Ankle Rotations',
    duration: '4 minutes',
    completed: false,
    difficulty: 'Easy',
    bodyPart: 'Ankles',
  },
  {
    id: '4',
    name: 'Seated Knee Extensions',
    duration: '5 minutes',
    completed: false,
    difficulty: 'Moderate',
    bodyPart: 'Legs',
  },
  {
    id: '5',
    name: 'Shoulder Rolls',
    duration: '3 minutes',
    completed: false,
    difficulty: 'Easy',
    bodyPart: 'Shoulders',
  },
];

export default function MyProgramScreen() {
  const navigation = useNavigation<NavProp>();

  const totalMinutes = exercises.reduce(
    (acc, ex) => acc + parseInt(ex.duration, 10),
    0,
  );
  const completedCount = exercises.filter(ex => ex.completed).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Program Header */}
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>Your Daily Program</Text>
        <Text style={styles.headerSubtitle}>
          Personalized for you by Dr. Smith
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="timer-outline" size={28} color="#BFDBFE" />
            <View>
              <Text style={styles.statLabel}>Total Time</Text>
              <Text style={styles.statValue}>{totalMinutes} minutes</Text>
            </View>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle" size={28} color="#BFDBFE" />
            <View>
              <Text style={styles.statLabel}>Completed</Text>
              <Text style={styles.statValue}>
                {completedCount}/{exercises.length}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Exercise List */}
      <Text style={styles.sectionTitle}>Today's Exercises</Text>
      {exercises.map(exercise => (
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
          activeOpacity={0.8}>
          <View style={styles.exerciseRow}>
            <Ionicons
              name={exercise.completed ? 'checkmark-circle' : 'square-outline'}
              size={28}
              color={exercise.completed ? '#22C55E' : '#D1D5DB'}
            />
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              <View style={styles.badgeRow}>
                <View style={[styles.badge, styles.blueBadge]}>
                  <Text style={[styles.badgeText, {color: '#1D4ED8'}]}>
                    {exercise.duration}
                  </Text>
                </View>
                <View style={[styles.badge, styles.purpleBadge]}>
                  <Text style={[styles.badgeText, {color: '#6D28D9'}]}>
                    {exercise.difficulty}
                  </Text>
                </View>
                <View style={[styles.badge, styles.orangeBadge]}>
                  <Text style={[styles.badgeText, {color: '#C2410C'}]}>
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
          <Ionicons name="barbell" size={24} color="#92400E" />
          <Text style={styles.encourageText}>
            Great progress! Keep up the excellent work!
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
    shadowOffset: {width: 0, height: 4},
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
    shadowOffset: {width: 0, height: 2},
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
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
});
