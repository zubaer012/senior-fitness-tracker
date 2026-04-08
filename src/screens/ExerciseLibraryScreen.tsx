import React, {useState} from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import {Search} from 'lucide-react-native';
import {categories, getExercisesByCategory} from '@shared/data/exercises';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

// Number of exercises to show as a preview per category
const PREVIEW_COUNT = 3;

const colorStyles = {
  blue: {
    card: '#EFF6FF',
    border: '#93C5FD',
    badge: '#DBEAFE',
    badgeText: '#1D4ED8',
    button: '#EFF6FF',
    buttonText: '#1D4ED8',
  },
  green: {
    card: '#F0FDF4',
    border: '#86EFAC',
    badge: '#DCFCE7',
    badgeText: '#15803D',
    button: '#F0FDF4',
    buttonText: '#15803D',
  },
  purple: {
    card: '#FAF5FF',
    border: '#C4B5FD',
    badge: '#EDE9FE',
    badgeText: '#6D28D9',
    button: '#FAF5FF',
    buttonText: '#6D28D9',
  },
  orange: {
    card: '#FFF7ED',
    border: '#FDBA74',
    badge: '#FFEDD5',
    badgeText: '#C2410C',
    button: '#FFF7ED',
    buttonText: '#C2410C',
  },
};

export default function ExerciseLibraryScreen() {
  const navigation = useNavigation<NavProp>();
  const [searchTerm, setSearchTerm] = useState('');

  // Build enriched category list from DB
  const enrichedCategories = categories.map(cat => ({
    ...cat,
    exercises: getExercisesByCategory(cat.id),
  }));

  const filteredCategories = enrichedCategories
    .map(cat => ({
      ...cat,
      exercises: cat.exercises.filter(ex => {
        const lower = searchTerm.toLowerCase();
        return (
          ex.name.toLowerCase().includes(lower) ||
          ex.tags.some(t => t.toLowerCase().includes(lower))
        );
      }),
    }))
    .filter(cat => cat.exercises.length > 0 || searchTerm === '');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.subtitle}>Browse all available exercises</Text>
        <View style={styles.searchContainer}>
          <Search size={22} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises..."
            placeholderTextColor="#9CA3AF"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
      </View>

      {/* Categories */}
      {filteredCategories.map(category => {
        const colors = colorStyles[category.color as keyof typeof colorStyles];
        const previewExercises = searchTerm
          ? category.exercises
          : category.exercises.slice(0, PREVIEW_COUNT);
        const hasMore = !searchTerm && category.exercises.length > PREVIEW_COUNT;

        return (
          <View key={category.id} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <View style={[styles.countBadge, {backgroundColor: colors.badge}]}>
                <Text
                  style={[styles.countBadgeText, {color: colors.badgeText}]}>
                  {category.exercises.length} exercises
                </Text>
              </View>
            </View>

            {previewExercises.map(exercise => (
              <TouchableOpacity
                key={exercise.id}
                style={[
                  styles.exerciseCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() =>
                  navigation.navigate('ExerciseDetail', {
                    exerciseId: exercise.id,
                  })
                }
                activeOpacity={0.8}>
                <View style={styles.cardContent}>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <View style={styles.tagRow}>
                    {exercise.tags.slice(0, 2).map(tag => (
                      <TouchableOpacity
                        key={tag}
                        style={styles.tagChip}
                        onPress={e => {
                          e.stopPropagation?.();
                          navigation.navigate('TagExercises', {tag});
                        }}
                        activeOpacity={0.7}>
                        <Text style={styles.tagChipText}>{tag}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View
                  style={[
                    styles.viewButton,
                    {backgroundColor: colors.button, borderColor: colors.border},
                  ]}>
                  <Text
                    style={[styles.viewButtonText, {color: colors.buttonText}]}>
                    View →
                  </Text>
                </View>
              </TouchableOpacity>
            ))}

            {hasMore && (
              <TouchableOpacity
                style={[
                  styles.viewAllButton,
                  {borderColor: colors.border},
                ]}
                onPress={() =>
                  navigation.navigate('CategoryExercises', {
                    categoryId: category.id,
                    categoryName: category.name,
                    color: category.color,
                  })
                }
                activeOpacity={0.8}>
                <Text style={[styles.viewAllText, {color: colors.badgeText}]}>
                  View all {category.exercises.length} exercises →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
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
    marginBottom: 24,
  },
  subtitle: {
    fontSize: 20,
    color: '#6B7280',
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#D1D5DB',
    paddingHorizontal: 16,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 20,
    color: '#111827',
    paddingVertical: 16,
  },
  categorySection: {
    marginBottom: 28,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  countBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  countBadgeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  exerciseCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 10,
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
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  tagChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F766E',
  },
  viewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 2,
  },
  viewButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  viewAllButton: {
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  viewAllText: {
    fontSize: 18,
    fontWeight: '700',
  },
});
