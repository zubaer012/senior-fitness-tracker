import React, {useState, useEffect, useRef} from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';

const LBS_OPTIONS = [
  0,
  ...Array.from({length: 40}, (_, i) => parseFloat(((i + 1) * 2.5).toFixed(1))),
  ...Array.from({length: 40}, (_, i) => 105 + i * 5),
];
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Timer, Play, Pause, List, CheckCircle2, AlertTriangle, Plus, Minus} from 'lucide-react-native';
import {getExerciseById} from '@shared/data/exercises';
import {useAuth} from '../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'ExerciseDetail'>;

type SetRow = {reps: number; weight: number; done: boolean};

export default function ExerciseDetailScreen({route}: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {addCompletion, removeCompletion, checkTodayCompleted, refreshCompletions} = useAuth();

  const exerciseId = route.params.exerciseId;
  const exercise = getExerciseById(exerciseId);
  const isCompleted = checkTodayCompleted(exerciseId);

  const [sets, setSets] = useState<SetRow[]>([{reps: 10, weight: 0, done: false}]);
  const [weightPickerSet, setWeightPickerSet] = useState<number | null>(null);
  const [exerciseStarted, setExerciseStarted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!exerciseStarted) return;
    intervalRef.current = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [exerciseStarted]);

  function formatTime(s: number): string {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  if (!exercise) {
    return (
      <View style={styles.container}>
        <Text style={{padding: 24, fontSize: 18, color: '#374151'}}>Exercise not found.</Text>
      </View>
    );
  }

  const completedSets = sets.filter(s => s.done);
  const canLog = completedSets.length > 0;

  function adjustReps(index: number, delta: number) {
    setSets(prev => prev.map((s, i) => i === index ? {...s, reps: Math.max(1, s.reps + delta)} : s));
  }

  function setWeightForSet(index: number, value: number) {
    setSets(prev => prev.map((s, i) => i === index ? {...s, weight: value} : s));
  }

  function toggleSetDone(index: number) {
    setSets(prev => prev.map((s, i) => i === index ? {...s, done: !s.done} : s));
  }

  function addSet() {
    const last = sets[sets.length - 1];
    setSets(prev => [...prev, {reps: last?.reps ?? 10, weight: last?.weight ?? 0, done: false}]);
  }

  function removeSet(index: number) {
    if (sets.length <= 1) {return;}
    setSets(prev => prev.filter((_, i) => i !== index));
  }

  async function handleLogWorkout() {
    if (!canLog) {return;}
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
    const setsPayload = completedSets.map((s, i) => ({
      setNumber: i + 1,
      reps: s.reps,
      weight: s.weight > 0 ? s.weight : undefined,
    }));
    await addCompletion(exerciseId, durationMinutes, setsPayload);
    refreshCompletions();
  }

  async function handleUndo() {
    await removeCompletion(exerciseId);
    refreshCompletions();
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    setExerciseStarted(false);
    setElapsedSeconds(0);
    setSets([{reps: 10, weight: 0, done: false}]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.headerCard}>
        <Text style={styles.exerciseTitle}>{exercise.name}</Text>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, styles.blueBadge, styles.badgeWithIcon]}>
            <Timer size={16} color="#1D4ED8" />
            <Text style={[styles.badgeText, {color: '#1D4ED8'}]}>{exercise.duration}</Text>
          </View>
          <View style={[styles.badge, styles.purpleBadge]}>
            <Text style={[styles.badgeText, {color: '#6D28D9'}]}>{exercise.difficulty}</Text>
          </View>
          <View style={[styles.badge, styles.orangeBadge]}>
            <Text style={[styles.badgeText, {color: '#C2410C'}]}>{exercise.bodyPart}</Text>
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
          <TouchableOpacity style={[styles.controlButton, styles.playControlBtn]} activeOpacity={0.8}>
            <View style={styles.controlButtonInner}>
              <Play size={18} color="#FFFFFF" />
              <Text style={styles.controlButtonText}>Play Video</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.controlButton, styles.pauseControlBtn]} activeOpacity={0.8}>
            <View style={styles.controlButtonInner}>
              <Pause size={18} color="#374151" />
              <Text style={styles.pauseButtonText}>Pause</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Set Logger / Completed — right after video */}
      {isCompleted ? (
        <View style={styles.completedCard}>
          <CheckCircle2 size={36} color="#16A34A" />
          <Text style={styles.completedTitle}>Logged Today!</Text>
          <Text style={styles.completedSub}>Great work on this exercise.</Text>
          <TouchableOpacity onPress={handleUndo} activeOpacity={0.7}>
            <Text style={styles.undoText}>Remove today's log</Text>
          </TouchableOpacity>
        </View>
      ) : !exerciseStarted ? (
        <TouchableOpacity
          style={styles.startCard}
          onPress={() => setExerciseStarted(true)}
          activeOpacity={0.85}>
          <Play size={28} color="#FFFFFF" />
          <Text style={styles.startCardText}>Start Exercise</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.setLoggerCard}>
          {/* Timer */}
          <View style={styles.timerRow}>
            <View style={styles.recordingDot} />
            <Text style={styles.timerText}>{formatTime(elapsedSeconds)}</Text>
          </View>
          {/* Column headers */}
          <View style={styles.setHeaderRow}>
            <Text style={[styles.setHeaderText, {width: 32}]}>SET</Text>
            <Text style={[styles.setHeaderText, {flex: 1}]}>REPS</Text>
            <Text style={[styles.setHeaderText, {flex: 1}]}>LBS</Text>
            <View style={{width: 44}} />
          </View>

          {sets.map((set, index) => (
            <View key={index} style={[styles.setRow, set.done && styles.setRowDone]}>
              {/* Set number — long press to remove */}
              <TouchableOpacity
                onLongPress={() => removeSet(index)}
                style={styles.setIndexBox}
                activeOpacity={0.6}>
                <Text style={styles.setIndexText}>{index + 1}</Text>
              </TouchableOpacity>

              {/* Reps stepper */}
              <View style={[styles.stepper, {flex: 2, marginRight: 8}]}>
                <TouchableOpacity onPress={() => adjustReps(index, -1)} style={styles.stepBtn} activeOpacity={0.7}>
                  <Minus size={16} color="#374151" />
                </TouchableOpacity>
                <Text style={styles.stepValue}>{set.reps}</Text>
                <TouchableOpacity onPress={() => adjustReps(index, 1)} style={styles.stepBtn} activeOpacity={0.7}>
                  <Plus size={16} color="#374151" />
                </TouchableOpacity>
              </View>

              {/* Weight tap-to-pick */}
              <TouchableOpacity
                style={[styles.weightPickerBtn, {flex: 1, marginRight: 8}]}
                onPress={() => setWeightPickerSet(index)}
                activeOpacity={0.7}>
                <Text style={styles.weightPickerText}>{set.weight}</Text>
                <Text style={styles.weightPickerChevron}>▾</Text>
              </TouchableOpacity>

              {/* Check */}
              <TouchableOpacity
                style={[styles.checkBtn, set.done && styles.checkBtnDone]}
                onPress={() => toggleSetDone(index)}
                activeOpacity={0.7}>
                {set.done && <CheckCircle2 size={20} color="#FFFFFF" />}
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity style={styles.addSetBtn} onPress={addSet} activeOpacity={0.7}>
            <Plus size={18} color="#2563EB" />
            <Text style={styles.addSetText}>Add Set</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.logBtn, !canLog && styles.logBtnDisabled]}
            onPress={handleLogWorkout}
            disabled={!canLog}
            activeOpacity={0.8}>
            <Text style={styles.logBtnText}>
              {canLog ? `Log ${completedSets.length} Set${completedSets.length > 1 ? 's' : ''}` : 'Check off a set to log'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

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
      {/* Weight picker modal */}
      <Modal
        visible={weightPickerSet !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setWeightPickerSet(null)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setWeightPickerSet(null)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Weight (lbs)</Text>
              <TouchableOpacity onPress={() => setWeightPickerSet(null)}>
                <Text style={styles.modalClose}>Done</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={LBS_OPTIONS}
              keyExtractor={item => String(item)}
              getItemLayout={(_, i) => ({length: 52, offset: 52 * i, index: i})}
              renderItem={({item}) => {
                const isSelected = weightPickerSet !== null && sets[weightPickerSet]?.weight === item;
                return (
                  <TouchableOpacity
                    style={[styles.modalOption, isSelected && styles.modalOptionSelected]}
                    onPress={() => {
                      if (weightPickerSet !== null) {setWeightForSet(weightPickerSet, item);}
                      setWeightPickerSet(null);
                    }}
                    activeOpacity={0.7}>
                    <Text style={[styles.modalOptionText, isSelected && styles.modalOptionTextSelected]}>
                      {item} lbs
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F3F4F6'},
  content: {padding: 20, paddingBottom: 40},
  headerCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, marginBottom: 16,
    borderWidth: 3, borderColor: '#93C5FD',
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  exerciseTitle: {fontSize: 28, fontWeight: 'bold', color: '#111827', marginBottom: 12},
  badgeRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16, alignItems: 'center'},
  badgeWithIcon: {flexDirection: 'row', alignItems: 'center', gap: 4},
  badge: {paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20},
  blueBadge: {backgroundColor: '#DBEAFE'},
  purpleBadge: {backgroundColor: '#EDE9FE'},
  orangeBadge: {backgroundColor: '#FFEDD5'},
  tealBadge: {backgroundColor: '#CCFBF1'},
  badgeText: {fontSize: 16, fontWeight: '600'},
  description: {fontSize: 20, color: '#374151', lineHeight: 30},
  videoCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, marginBottom: 16,
    borderWidth: 3, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  sectionTitle: {fontSize: 22, fontWeight: 'bold', color: '#111827', marginBottom: 16},
  sectionTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16},
  sectionTitleText: {fontSize: 22, fontWeight: 'bold', color: '#111827'},
  videoPlaceholder: {
    backgroundColor: '#111827', borderRadius: 16, aspectRatio: 16 / 9,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  playButton: {
    backgroundColor: '#3B82F6', borderRadius: 999, width: 80, height: 80,
    alignItems: 'center', justifyContent: 'center',
  },
  videoControls: {flexDirection: 'row', gap: 12},
  controlButton: {flex: 1, paddingVertical: 16, borderRadius: 16, alignItems: 'center'},
  controlButtonInner: {flexDirection: 'row', alignItems: 'center', gap: 6},
  playControlBtn: {backgroundColor: '#3B82F6'},
  pauseControlBtn: {backgroundColor: '#E5E7EB'},
  controlButtonText: {fontSize: 18, fontWeight: 'bold', color: '#FFFFFF'},
  pauseButtonText: {fontSize: 18, fontWeight: 'bold', color: '#374151'},
  // Set logger
  setLoggerCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, marginBottom: 16,
    borderWidth: 3, borderColor: '#BFDBFE',
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  setHeaderRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingHorizontal: 2},
  setHeaderText: {fontSize: 12, fontWeight: '700', color: '#9CA3AF', textAlign: 'center'},
  setRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingVertical: 6, borderRadius: 14, paddingHorizontal: 2},
  setRowDone: {backgroundColor: '#F0FDF4'},
  setIndexBox: {width: 32, alignItems: 'center'},
  setIndexText: {fontSize: 17, fontWeight: '700', color: '#6B7280'},
  stepper: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#F3F4F6', borderRadius: 12, paddingVertical: 6, paddingHorizontal: 4,
  },
  stepBtn: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: {width: 0, height: 1}, shadowOpacity: 0.06, shadowRadius: 2, elevation: 1,
  },
  stepValue: {fontSize: 18, fontWeight: '700', color: '#111827', minWidth: 32, textAlign: 'center'},
  checkBtn: {
    width: 44, height: 44, borderRadius: 22, borderWidth: 2,
    borderColor: '#D1D5DB', backgroundColor: '#F9FAFB',
    alignItems: 'center', justifyContent: 'center',
  },
  checkBtnDone: {backgroundColor: '#22C55E', borderColor: '#16A34A'},
  addSetBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12, marginTop: 4,
  },
  addSetText: {fontSize: 17, fontWeight: '700', color: '#2563EB'},
  logBtn: {
    backgroundColor: '#2563EB', borderRadius: 16, paddingVertical: 18,
    alignItems: 'center', marginTop: 12,
  },
  logBtnDisabled: {backgroundColor: '#BFDBFE'},
  logBtnText: {fontSize: 19, fontWeight: 'bold', color: '#FFFFFF'},
  // Completed
  completedCard: {
    backgroundColor: '#F0FDF4', borderRadius: 24, padding: 28, marginBottom: 16,
    borderWidth: 3, borderColor: '#86EFAC', alignItems: 'center',
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  completedTitle: {fontSize: 24, fontWeight: 'bold', color: '#15803D', marginTop: 12},
  completedSub: {fontSize: 18, color: '#4B5563', marginTop: 6},
  undoText: {fontSize: 16, color: '#9CA3AF', marginTop: 16, textDecorationLine: 'underline'},
  // Sections below
  sectionCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, marginBottom: 16, borderWidth: 3,
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  greenBorder: {borderColor: '#86EFAC'},
  purpleBorder: {borderColor: '#C4B5FD'},
  stepRow: {flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 14},
  stepNumber: {
    backgroundColor: '#22C55E', borderRadius: 999, width: 40, height: 40,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  stepNumberText: {color: '#FFFFFF', fontSize: 18, fontWeight: 'bold'},
  stepText: {fontSize: 18, color: '#1F2937', flex: 1, lineHeight: 28, paddingTop: 6},
  benefitRow: {flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12},
  benefitText: {fontSize: 18, color: '#1F2937', flex: 1},
  safetyCard: {
    backgroundColor: '#FEFCE8', borderRadius: 24, padding: 24, marginBottom: 16,
    borderWidth: 3, borderColor: '#FDE047',
    shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  tipRow: {flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 12},
  tipText: {fontSize: 18, color: '#1F2937', flex: 1, lineHeight: 28},
  // Start button
  startCard: {
    backgroundColor: '#2563EB', borderRadius: 24, padding: 28, marginBottom: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
    shadowColor: '#2563EB', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.35, shadowRadius: 12, elevation: 6,
  },
  startCardText: {fontSize: 22, fontWeight: '700', color: '#FFFFFF'},
  // Timer
  timerRow: {alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, marginBottom: 20},
  recordingDot: {width: 10, height: 10, borderRadius: 5, backgroundColor: '#EF4444'},
  timerText: {fontSize: 44, fontWeight: '700', color: '#111827', fontVariant: ['tabular-nums']},
  // Weight picker
  weightPickerBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#F3F4F6', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 8, gap: 4,
  },
  weightPickerText: {fontSize: 18, fontWeight: '700', color: '#111827'},
  weightPickerChevron: {fontSize: 14, color: '#9CA3AF'},
  // Modal
  modalOverlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end'},
  modalSheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  modalTitle: {fontSize: 18, fontWeight: '700', color: '#111827'},
  modalClose: {fontSize: 17, fontWeight: '600', color: '#2563EB'},
  modalOption: {paddingVertical: 14, paddingHorizontal: 24, height: 52, justifyContent: 'center'},
  modalOptionSelected: {backgroundColor: '#EFF6FF'},
  modalOptionText: {fontSize: 18, color: '#374151'},
  modalOptionTextSelected: {color: '#2563EB', fontWeight: '700'},
});
