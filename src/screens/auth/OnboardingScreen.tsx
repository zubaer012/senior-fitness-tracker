import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {ChevronRight, ChevronLeft, Check} from 'lucide-react-native';
import {useAuth} from '../../context/AuthContext';
import type {UserProfile} from '@shared/data/userDatabase';
import {GOAL_OPTIONS, getDefaultProgram, getProgramType} from '@shared/data/userDatabase';

const PARQ_QUESTIONS = [
  'Has your doctor ever said that you have a heart condition and that you should only do physical activity recommended by a doctor?',
  'Do you feel pain in your chest when you do physical activity?',
  'In the past month, have you had chest pain when you were NOT doing physical activity?',
  'Do you lose your balance because of dizziness, or do you ever lose consciousness?',
  'Do you have a bone or joint problem that could be worsened by a change in your physical activity?',
  'Is your doctor currently prescribing drugs (e.g., water pills) for your blood pressure or heart condition?',
  'Do you know of any other reason why you should not do physical activity?',
];

type Step = 'basic' | 'parq' | 'goals' | 'done';
const PROGRESS_STEPS: Step[] = ['basic', 'parq', 'goals'];

function ProgressBar({step}: {step: Step}) {
  const idx = PROGRESS_STEPS.indexOf(step);
  return (
    <View style={styles.progressBar}>
      {PROGRESS_STEPS.map((s, i) => (
        <View key={s} style={[styles.progressSegment, i <= idx && styles.progressActive]} />
      ))}
    </View>
  );
}

export default function OnboardingScreen() {
  const {account, saveProfile, updateProfile} = useAuth();
  const [step, setStep] = useState<Step>('basic');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<UserProfile['gender']>('prefer_not_to_say');

  // PAR-Q: null = unanswered, true = yes, false = no
  const [parqAnswers, setParqAnswers] = useState<(boolean | null)[]>(
    Array(PARQ_QUESTIONS.length).fill(null),
  );

  const [goals, setGoals] = useState<string[]>([]);
  const [error, setError] = useState('');

  function toggleGoal(g: string) {
    setGoals(prev => (prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]));
  }

  function answerParq(index: number, value: boolean) {
    setParqAnswers(prev => prev.map((a, i) => (i === index ? value : a)));
  }

  async function nextStep() {
    setError('');

    if (step === 'basic') {
      if (!firstName.trim() || !lastName.trim()) {
        setError('Please enter your first and last name.');
        return;
      }
      const ageNum = parseInt(age, 10);
      if (!age || isNaN(ageNum) || ageNum < 18 || ageNum > 120) {
        setError('Please enter a valid age (18–120).');
        return;
      }
      setStep('parq');

    } else if (step === 'parq') {
      if (parqAnswers.some(a => a === null)) {
        setError('Please answer all questions before continuing.');
        return;
      }
      const anyYes = parqAnswers.some(a => a === true);
      if (!account) {return;}

      const medicalStatus = anyYes ? 'required' : 'not_required';
      const profile: UserProfile = {
        userId: account.id,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        age: parseInt(age, 10),
        gender,
        fitnessLevel: 'beginner',
        goals: [],
        healthConditions: [],
        dailyGoalMinutes: 20,
        programExerciseIds: getDefaultProgram('beginner'),
        prescribedBy: 'Self-enrolled',
        programType: getProgramType('beginner'),
        memberSince: new Date().getFullYear().toString(),
        medicalStatus,
      };

      if (anyYes) {
        await saveProfile(profile);
        // AppNavigator will detect medicalStatus === 'required' and show MedicalClearanceScreen
        return;
      }
      await saveProfile(profile);
      setStep('goals');

    } else if (step === 'goals') {
      if (goals.length === 0) {
        setError('Please select at least one goal.');
        return;
      }
      if (!account) {return;}
      await updateProfile({goals});
      setStep('done');
    }
  }

  if (step === 'done') {
    return (
      <SafeAreaView style={styles.doneContainer}>
        <View style={styles.doneCheckCircle}>
          <Check size={48} color="#FFFFFF" />
        </View>
        <Text style={styles.doneTitle}>You're all set!</Text>
        <Text style={styles.doneName}>Welcome, {firstName}!</Text>
        <Text style={styles.doneSubtitle}>
          Your personalized exercise program is ready. Let's get moving!
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">

          <View style={styles.header}>
            <Text style={styles.title}>Set up your profile</Text>
            <Text style={styles.subtitle}>
              Step {PROGRESS_STEPS.indexOf(step) + 1} of {PROGRESS_STEPS.length}
            </Text>
          </View>

          <ProgressBar step={step} />

          {/* ── Step 1: Basic info ── */}
          {step === 'basic' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Basic Information</Text>
              <View style={styles.row}>
                <View style={[styles.field, {flex: 1}]}>
                  <Text style={styles.label}>First name</Text>
                  <TextInput
                    style={styles.input}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="Margaret"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View style={[styles.field, {flex: 1}]}>
                  <Text style={styles.label}>Last name</Text>
                  <TextInput
                    style={styles.input}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Johnson"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  style={styles.input}
                  value={age}
                  onChangeText={setAge}
                  placeholder="72"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Gender</Text>
                <View style={styles.optionGrid}>
                  {(['male', 'female', 'other', 'prefer_not_to_say'] as const).map(g => (
                    <TouchableOpacity
                      key={g}
                      style={[styles.optionButton, gender === g && styles.optionSelected]}
                      onPress={() => setGender(g)}
                      activeOpacity={0.7}>
                      <Text style={[styles.optionText, gender === g && styles.optionSelectedText]}>
                        {g === 'prefer_not_to_say' ? 'Prefer not to say' : g.charAt(0).toUpperCase() + g.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* ── Step 2: PAR-Q ── */}
          {step === 'parq' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Health Questionnaire</Text>
              <Text style={styles.parqIntro}>
                Please answer YES or NO to each of the following questions honestly.
                This is a standard Physical Activity Readiness Questionnaire (PAR-Q).
              </Text>
              {PARQ_QUESTIONS.map((q, i) => (
                <View key={i} style={styles.parqCard}>
                  <Text style={styles.parqNumber}>Q{i + 1}</Text>
                  <Text style={styles.parqQuestion}>{q}</Text>
                  <View style={styles.parqButtons}>
                    <TouchableOpacity
                      style={[styles.parqBtn, parqAnswers[i] === true && styles.parqBtnYes]}
                      onPress={() => answerParq(i, true)}
                      activeOpacity={0.7}>
                      <Text style={[styles.parqBtnText, parqAnswers[i] === true && styles.parqBtnTextSelected]}>
                        YES
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.parqBtn, parqAnswers[i] === false && styles.parqBtnNo]}
                      onPress={() => answerParq(i, false)}
                      activeOpacity={0.7}>
                      <Text style={[styles.parqBtnText, parqAnswers[i] === false && styles.parqBtnTextSelected]}>
                        NO
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* ── Step 3: Goals ── */}
          {step === 'goals' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Goals</Text>
              <Text style={styles.subtitle}>Select everything that applies.</Text>
              {GOAL_OPTIONS.map(g => (
                <TouchableOpacity
                  key={g}
                  style={[styles.goalButton, goals.includes(g) && styles.goalSelected]}
                  onPress={() => toggleGoal(g)}
                  activeOpacity={0.7}>
                  {goals.includes(g) && <Check size={20} color="#16A34A" />}
                  <Text style={[styles.goalText, goals.includes(g) && styles.goalSelectedText]}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.navRow}>
            {step !== 'basic' && (
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setStep(PROGRESS_STEPS[PROGRESS_STEPS.indexOf(step) - 1] as Step)}
                activeOpacity={0.7}>
                <ChevronLeft size={24} color="#374151" />
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.nextButton, step !== 'basic' && styles.nextButtonFlex]}
              onPress={nextStep}
              activeOpacity={0.8}>
              <Text style={styles.nextText}>
                {step === 'goals' ? 'Finish Setup' : 'Continue'}
              </Text>
              <ChevronRight size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: '#EFF6FF'},
  container: {flex: 1, backgroundColor: '#EFF6FF'},
  content: {padding: 24, paddingBottom: 48},
  header: {marginBottom: 16},
  title: {fontSize: 32, fontWeight: 'bold', color: '#111827'},
  subtitle: {fontSize: 18, color: '#6B7280', marginTop: 4},
  progressBar: {flexDirection: 'row', gap: 8, marginBottom: 28},
  progressSegment: {flex: 1, height: 10, borderRadius: 5, backgroundColor: '#E5E7EB'},
  progressActive: {backgroundColor: '#3B82F6'},
  section: {gap: 20},
  sectionTitle: {fontSize: 26, fontWeight: 'bold', color: '#1F2937'},
  row: {flexDirection: 'row', gap: 12},
  field: {gap: 8},
  label: {fontSize: 18, fontWeight: '600', color: '#374151'},
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#D1D5DB',
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 20,
    color: '#111827',
  },
  optionGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4},
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  optionSelected: {borderColor: '#3B82F6', backgroundColor: '#EFF6FF'},
  optionText: {fontSize: 16, fontWeight: '600', color: '#374151'},
  optionSelectedText: {color: '#2563EB'},
  // PAR-Q
  parqIntro: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  parqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    padding: 16,
    gap: 12,
  },
  parqNumber: {fontSize: 13, fontWeight: '700', color: '#9CA3AF', letterSpacing: 1},
  parqQuestion: {fontSize: 17, color: '#1F2937', lineHeight: 26},
  parqButtons: {flexDirection: 'row', gap: 12},
  parqBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
  },
  parqBtnYes: {borderColor: '#EF4444', backgroundColor: '#FEF2F2'},
  parqBtnNo: {borderColor: '#22C55E', backgroundColor: '#F0FDF4'},
  parqBtnText: {fontSize: 16, fontWeight: '700', color: '#9CA3AF'},
  parqBtnTextSelected: {color: '#111827'},
  // Goals
  goalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
    gap: 10,
  },
  goalSelected: {borderColor: '#22C55E', backgroundColor: '#F0FDF4'},
  goalText: {fontSize: 20, color: '#1F2937', flex: 1},
  goalSelectedText: {color: '#15803D', fontWeight: '600'},
  // Error
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FECACA',
    padding: 16,
    marginTop: 16,
  },
  errorText: {fontSize: 18, color: '#DC2626'},
  // Nav
  navRow: {flexDirection: 'row', gap: 12, marginTop: 28},
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#D1D5DB',
  },
  backText: {fontSize: 20, fontWeight: 'bold', color: '#374151'},
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#3B82F6',
    borderRadius: 16,
    paddingVertical: 18,
  },
  nextButtonFlex: {flex: 1},
  nextText: {fontSize: 22, fontWeight: 'bold', color: '#FFFFFF'},
  // Done
  doneContainer: {
    flex: 1,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  doneCheckCircle: {
    backgroundColor: '#22C55E',
    borderRadius: 999,
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  doneTitle: {fontSize: 40, fontWeight: 'bold', color: '#111827', marginBottom: 12},
  doneName: {fontSize: 26, fontWeight: 'bold', color: '#2563EB', marginBottom: 12},
  doneSubtitle: {fontSize: 22, color: '#6B7280', textAlign: 'center', lineHeight: 32},
});
