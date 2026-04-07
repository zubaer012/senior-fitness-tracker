import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import {getExercisesByCategory} from '@shared/data/exercises';
import type {CategoryId} from '@shared/data/exercises';

type Props = NativeStackScreenProps<RootStackParamList, 'CategoryExercises'>;

const colorStyles = {
  blue: {
    card: '#EFF6FF',
    border: '#93C5FD',
    badge: '#DBEAFE',
    badgeText: '#1D4ED8',
    button: '#EFF6FF',
    buttonText: '#1D4ED8',
    diffBadge: '#DBEAFE',
    diffText: '#1D4ED8',
  },
  green: {
    card: '#F0FDF4',
    border: '#86EFAC',
    badge: '#DCFCE7',
    badgeText: '#15803D',
    button: '#F0FDF4',
    buttonText: '#15803D',
    diffBadge: '#DCFCE7',
    diffText: '#15803D',
  },
  purple: {
    card: '#FAF5FF',
    border: '#C4B5FD',
    badge: '#EDE9FE',
    badgeText: '#6D28D9',
    button: '#FAF5FF',
    buttonText: '#6D28D9',
    diffBadge: '#EDE9FE',
    diffText: '#6D28D9',
  },
  orange: {
    card: '#FFF7ED',
    border: '#FDBA74',
    badge: '#FFEDD5',
    badgeText: '#C2410C',
    button: '#FFF7ED',
    buttonText: '#C2410C',
    diffBadge: '#FFEDD5',
    diffText: '#C2410C',
  },
};

export default function CategoryExercisesScreen({route, navigation}: Props) {
  const navigateToTag = (tag: string) => navigation.navigate('TagExercises', {tag});
  const {categoryId, categoryName, color} = route.params;
  const exercises = getExercisesByCategory(categoryId as CategoryId);
  const colors = colorStyles[color as keyof typeof colorStyles];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>
          {exercises.length} exercises available
        </Text>
      </View>

      {exercises.map(exercise => (
        <TouchableOpacity
          key={exercise.id}
          style={[
            styles.exerciseCard,
            {backgroundColor: colors.card, borderColor: colors.border},
          ]}
          onPress={() =>
            navigation.navigate('ExerciseDetail', {exerciseId: exercise.id})
          }
          activeOpacity={0.8}>
          <View style={styles.cardContent}>
            <Text style={styles.exerciseName}>{exercise.name}</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, {backgroundColor: colors.badge}]}>
                <Text style={[styles.badgeText, {color: colors.badgeText}]}>
                  {exercise.duration}
                </Text>
              </View>
              <View style={[styles.badge, styles.difficultyBadge]}>
                <Text style={styles.difficultyText}>{exercise.difficulty}</Text>
              </View>
              {exercise.tags.slice(0, 2).map(tag => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.badge, styles.tealBadge]}
                  onPress={() => navigateToTag(tag)}
                  activeOpacity={0.7}>
                  <Text style={styles.tealText}>{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View
            style={[
              styles.viewButton,
              {backgroundColor: colors.button, borderColor: colors.border},
            ]}>
            <Text style={[styles.viewButtonText, {color: colors.buttonText}]}>
              View →
            </Text>
          </View>
        </TouchableOpacity>
      ))}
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
  header: {
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 20,
    color: '#6B7280',
  },
  exerciseCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardContent: {
    flex: 1,
    marginRight: 12,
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
    gap: 6,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  difficultyBadge: {
    backgroundColor: '#EDE9FE',
  },
  difficultyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6D28D9',
  },
  bodyPartBadge: {
    backgroundColor: '#FFEDD5',
  },
  bodyPartText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#C2410C',
  },
  tealBadge: {
    backgroundColor: '#CCFBF1',
  },
  tealText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F766E',
  },
  viewButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
  },
  viewButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
