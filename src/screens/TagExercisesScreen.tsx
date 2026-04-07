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
import {getExercisesByTag} from '@shared/data/exercises';

type Props = NativeStackScreenProps<RootStackParamList, 'TagExercises'>;

export default function TagExercisesScreen({route, navigation}: Props) {
  const {tag} = route.params;
  const exercises = getExercisesByTag(tag);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>
          {exercises.length} exercise{exercises.length !== 1 ? 's' : ''} found
        </Text>
      </View>

      {exercises.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No exercises found for this tag.</Text>
        </View>
      ) : (
        exercises.map(exercise => (
          <TouchableOpacity
            key={exercise.id}
            style={styles.exerciseCard}
            onPress={() =>
              navigation.navigate('ExerciseDetail', {exerciseId: exercise.id})
            }
            activeOpacity={0.8}>
            <View style={styles.cardContent}>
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
                {exercise.tags.slice(0, 2).map(t => (
                  <View key={t} style={[styles.badge, styles.tealBadge]}>
                    <Text style={[styles.badgeText, {color: '#0F766E'}]}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.viewButton}>
              <Text style={styles.viewButtonText}>View →</Text>
            </View>
          </TouchableOpacity>
        ))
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
  header: {
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 20,
    color: '#6B7280',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#E5E7EB',
  },
  emptyText: {
    fontSize: 18,
    color: '#9CA3AF',
  },
  exerciseCard: {
    backgroundColor: '#F0FDFA',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 3,
    borderColor: '#5EEAD4',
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
  blueBadge: {backgroundColor: '#DBEAFE'},
  purpleBadge: {backgroundColor: '#EDE9FE'},
  tealBadge: {backgroundColor: '#CCFBF1'},
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  viewButton: {
    backgroundColor: '#F0FDFA',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#5EEAD4',
  },
  viewButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F766E',
  },
});
