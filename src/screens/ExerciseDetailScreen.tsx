import React, {useState} from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import Ionicons from 'react-native-vector-icons/Ionicons';

type Props = NativeStackScreenProps<RootStackParamList, 'ExerciseDetail'>;

const exerciseData = {
  id: 'default',
  name: 'Seated Marching',
  duration: '5 minutes',
  difficulty: 'Easy',
  bodyPart: 'Legs',
  description:
    'A gentle exercise to improve leg strength and circulation while seated safely in a chair.',
  steps: [
    'Sit up straight in a sturdy chair',
    'Keep your feet flat on the floor',
    'Lift your right knee up as high as comfortable',
    'Lower it back down slowly',
    'Repeat with your left knee',
    'Continue alternating for 5 minutes',
  ],
  benefits: [
    'Improves leg strength',
    'Increases circulation',
    'Maintains mobility',
    'Low impact and safe',
  ],
  tips: [
    'Keep breathing normally throughout',
    'Stop if you feel dizzy or uncomfortable',
    'Hold onto the chair sides for balance if needed',
  ],
};

export default function ExerciseDetailScreen({route}: Props) {
  const [isCompleted, setIsCompleted] = useState(false);
  const exercise = {...exerciseData, id: route.params.exerciseId};

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Exercise Header */}
      <View style={styles.headerCard}>
        <Text style={styles.exerciseTitle}>{exercise.name}</Text>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, styles.blueBadge, {flexDirection: 'row', alignItems: 'center', gap: 4}]}>
            <Ionicons name="timer-outline" size={16} color="#1D4ED8" />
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
        <Text style={styles.description}>{exercise.description}</Text>
      </View>

      {/* Video Guide */}
      <View style={styles.videoCard}>
        <Text style={styles.sectionTitle}>Video Guide</Text>
        <View style={styles.videoPlaceholder}>
          <TouchableOpacity style={styles.playButton} activeOpacity={0.8}>
            <Ionicons name="play" size={32} color="#FFFFFF" style={{marginLeft: 4}} />
          </TouchableOpacity>
        </View>
        <View style={styles.videoControls}>
          <TouchableOpacity
            style={[styles.controlButton, styles.playControlBtn]}
            activeOpacity={0.8}>
            <View style={styles.controlButtonInner}>
              <Ionicons name="play" size={18} color="#FFFFFF" />
              <Text style={styles.controlButtonText}>Play Video</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlButton, styles.pauseControlBtn]}
            activeOpacity={0.8}>
            <View style={styles.controlButtonInner}>
              <Ionicons name="pause" size={18} color="#374151" />
              <Text style={styles.pauseButtonText}>Pause</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Step-by-Step */}
      <View style={[styles.sectionCard, styles.greenBorder]}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="list-outline" size={22} color="#111827" />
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
            <Ionicons name="checkmark-circle" size={24} color="#16A34A" />
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}
      </View>

      {/* Safety Tips */}
      <View style={styles.safetyCard}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="warning" size={22} color="#D97706" />
          <Text style={styles.sectionTitleText}>Safety Tips</Text>
        </View>
        {exercise.tips.map((tip, index) => (
          <View key={index} style={styles.tipRow}>
            <Ionicons name="warning" size={20} color="#D97706" />
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>

      {/* Mark Complete */}
      <TouchableOpacity
        style={[styles.completeButton, isCompleted && styles.completedButton]}
        onPress={() => setIsCompleted(!isCompleted)}
        activeOpacity={0.8}>
        <View style={styles.completeButtonInner}>
          {isCompleted && (
            <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
          )}
          <Text
            style={[
              styles.completeButtonText,
              isCompleted && styles.completedButtonText,
            ]}>
            {isCompleted ? 'Completed! Great Job!' : 'Mark as Complete'}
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
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  blueBadge: {backgroundColor: '#DBEAFE'},
  purpleBadge: {backgroundColor: '#EDE9FE'},
  orangeBadge: {backgroundColor: '#FFEDD5'},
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
