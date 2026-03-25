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
import Ionicons from 'react-native-vector-icons/Ionicons';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const categories = [
  {
    name: 'Chair Exercises',
    count: 12,
    color: 'blue',
    exercises: [
      {id: '1', name: 'Seated Marching'},
      {id: '2', name: 'Arm Circles'},
      {id: '3', name: 'Ankle Rotations'},
    ],
  },
  {
    name: 'Balance',
    count: 8,
    color: 'green',
    exercises: [
      {id: '6', name: 'Standing Balance'},
      {id: '7', name: 'Heel-Toe Walk'},
      {id: '8', name: 'Single Leg Stand'},
    ],
  },
  {
    name: 'Flexibility',
    count: 10,
    color: 'purple',
    exercises: [
      {id: '9', name: 'Neck Stretches'},
      {id: '10', name: 'Shoulder Rolls'},
      {id: '11', name: 'Gentle Back Stretch'},
    ],
  },
  {
    name: 'Strength',
    count: 15,
    color: 'orange',
    exercises: [
      {id: '4', name: 'Seated Knee Extensions'},
      {id: '12', name: 'Wall Push-ups'},
      {id: '13', name: 'Bicep Curls'},
    ],
  },
];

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

  const filteredCategories = categories
    .map(cat => ({
      ...cat,
      exercises: cat.exercises.filter(ex =>
        ex.name.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    }))
    .filter(cat => cat.exercises.length > 0 || searchTerm === '');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.subtitle}>Browse all available exercises</Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={22} color="#9CA3AF" />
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
        return (
          <View key={category.name} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <View style={[styles.countBadge, {backgroundColor: colors.badge}]}>
                <Text
                  style={[styles.countBadgeText, {color: colors.badgeText}]}>
                  {category.count} exercises
                </Text>
              </View>
            </View>

            {category.exercises.map(exercise => (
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
                <Text style={styles.exerciseName}>{exercise.name}</Text>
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
  exerciseName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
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
});
