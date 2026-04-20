import React from 'react';
import {ScrollView, View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Timer, Play, Pause, List, CheckCircle2, AlertTriangle} from 'lucide-react-native';
import {getExerciseById} from '@shared/data/exercises';
import {useAuth} from '../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'ExerciseDetail'>;

export default function ExerciseDetailScreen({route}: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const {addCompletion, removeCompletion, checkTodayCompleted, refreshCompletions} = useAuth();

  const exerciseId = route.params.exerciseId;
  const exercise = getExerciseById(exerciseId);
  const isCompleted = checkTodayCompleted(exerciseId);

  if (!exercise) {
    return (
      <View style={styles.container}>
        <Text style={{padding: 24, fontSize: 18, color: '#374151'}}>
          Exercise not found.
        </Text>
      </View>
    );
  }

  const handleToggleComplete = () => {
    if (!exerciseId) return;

    if (isCompleted) {
      removeCompletion(exerciseId);
    } else {
      const durationMinutes = parseInt(exercise.duration, 10) || 5;
      addCompletion(exerciseId, durationMinutes);
    }

    refreshCompletions();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Exercise Header */}
      <View style={styles.headerCard}>
        <Text style={styles.exerciseTitle}>{exercise.name}</Text>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, styles.blueBadge, styles.badgeWithIcon]}>
            <Timer size={16} color="#1D4ED8" />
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
          {exercise.tags.map(tag => (
            <TouchableOpacity
              key={tag}
              style={[styles.badge, styles.tealBadge]}
              onPress={() => navigation.navigate('TagExercises', {tag})}
              activeOpacity={0.7}>
              <Text style={[styles.badgeText, {color: '#0F766E'}]}>{tag}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.description}>{exercise.description}</Text>
      </View>

      {/* Video Guide */}
      <View style={styles.videoCard}>
        <Text style={styles.sectionTitle}>Video Guide</Text>
        <View style={styles.videoPlaceholder}>
          <TouchableOpacity style={styles.playButton} activeOpacity={0.8}>
            <Play size={32} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.videoControls}>
          <TouchableOpacity
            style={[styles.controlButton, styles.playControlBtn]}
            activeOpacity={0.8}>
            <View style={styles.controlButtonInner}>
              <Play size={18} color="#FFFFFF" />
              <Text style={styles.controlButtonText}>Play Video</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlButton, styles.pauseControlBtn]}
            activeOpacity={0.8}>
            <View style={styles.controlButtonInner}>
              <Pause size={18} color="#374151" />
              <Text style={styles.pauseButtonText}>Pause</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Step-by-Step */}
      <View style={[styles.sectionCard, styles.greenBorder]}>
        <View style={styles.sectionTitleRow}>
          <List size={22} color="#111827" />
          <Text style={styles.sectionTitleText}>Step-by-Step Instructions</Text>
        </View>
        {exercise.steps.map((step, index) => (
          <View key={index} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>

      {/* Benefits */}
      <View style={[styles.sectionCard, styles.purpleBorder]}>
        <Text style={styles.sectionTitle}>Benefits</Text>
        {exercise.benefits.map((benefit, index) => (
          <View key={index} style={styles.benefitRow}>
            <CheckCircle2 size={24} color="#16A34A" />
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}
      </View>

      {/* Safety Tips */}
      <View style={styles.safetyCard}>
        <View style={styles.sectionTitleRow}>
          <AlertTriangle size={22} color="#D97706" />
          <Text style={styles.sectionTitleText}>Safety Tips</Text>
        </View>
        {exercise.tips.map((tip, index) => (
          <View key={index} style={styles.tipRow}>
            <AlertTriangle size={20} color="#D97706" />
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>

      {/* 3. Mark Complete / Undo Toggle Button */}
      <TouchableOpacity
        style={[styles.completeButton, isCompleted && styles.completedButton]}
        onPress={handleToggleComplete}
        activeOpacity={0.7}>
        <View style={styles.completeButtonInner}>
          {isCompleted && (
            <CheckCircle2 size={24} color="#FFFFFF" />
          )}
          <Text
            style={[
              styles.completeButtonText,
              isCompleted && styles.completedButtonText,
            ]}>
            {isCompleted ? 'Completed! (Tap to Undo)' : 'Mark as Complete'}
          </Text>
        </View>
      </TouchableOpacity>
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
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#93C5FD',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  exerciseTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  badgeWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  blueBadge: {backgroundColor: '#DBEAFE'},
  purpleBadge: {backgroundColor: '#EDE9FE'},
  orangeBadge: {backgroundColor: '#FFEDD5'},
  tealBadge: {backgroundColor: '#CCFBF1'},
  badgeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontSize: 20,
    color: '#374151',
    lineHeight: 30,
  },
  videoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitleText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
  },
  videoPlaceholder: {
    backgroundColor: '#111827',
    borderRadius: 16,
    aspectRatio: 16 / 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  playButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 999,
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoControls: {
    flexDirection: 'row',
    gap: 12,
  },
  controlButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  controlButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  playControlBtn: {
    backgroundColor: '#3B82F6',
  },
  pauseControlBtn: {
    backgroundColor: '#E5E7EB',
  },
  controlButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  pauseButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  greenBorder: {
    borderColor: '#86EFAC',
  },
  purpleBorder: {
    borderColor: '#C4B5FD',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: 14,
  },
  stepNumber: {
    backgroundColor: '#22C55E',
    borderRadius: 999,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  stepText: {
    fontSize: 18,
    color: '#1F2937',
    flex: 1,
    lineHeight: 28,
    paddingTop: 6,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 18,
    color: '#1F2937',
    flex: 1,
  },
  safetyCard: {
    backgroundColor: '#FEFCE8',
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#FDE047',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: 12,
  },
  tipText: {
    fontSize: 18,
    color: '#1F2937',
    flex: 1,
    lineHeight: 28,
  },
  completeButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 22,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#D1D5DB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  completedButton: {
    backgroundColor: '#22C55E',
    borderColor: '#16A34A',
  },
  completeButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  completeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  completedButtonText: {
    color: '#FFFFFF',
  },
});
