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
import {ChevronRight, ChevronLeft, Check} from 'lucide-react-native';
import {useAuth} from '../../context/AuthContext';
import type {UserProfile, FitnessLevel} from '@shared/data/userDatabase';
import {
  GOAL_OPTIONS,
  HEALTH_CONDITIONS,
  getDefaultProgram,
  getProgramType,
} from '@shared/data/userDatabase';

type Step = 'basic' | 'health' | 'goals' | 'done';
const STEPS: Step[] = ['basic', 'health', 'goals', 'done'];

function ProgressBar({step}: {step: Step}) {
  const idx = STEPS.indexOf(step);
  return (
    <View style={styles.progressBar}>
      {STEPS.slice(0, 3).map((s, i) => (
        <View
          key={s}
          style={[styles.progressSegment, i <= idx && styles.progressActive]}
        />
      ))}
    </View>
  );
}

export default function OnboardingScreen() {
  const {account, saveProfile} = useAuth();
  const [step, setStep] = useState<Step>('basic');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<UserProfile['gender']>('prefer_not_to_say');

  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('beginner');
  const [dailyGoal, setDailyGoal] = useState('20');
  const [conditions, setConditions] = useState<string[]>(['None of the above']);

  const [goals, setGoals] = useState<string[]>([]);
  const [error, setError] = useState('');

  function toggleCondition(c: string) {
    if (c === 'None of the above') {
      setConditions(['None of the above']);
      return;
    }
    setConditions(prev => {
      const without = prev.filter(x => x !== 'None of the above');
      return without.includes(c) ? without.filter(x => x !== c) : [...without, c];
    });
  }

  function toggleGoal(g: string) {
    setGoals(prev => (prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]));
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
      setStep('health');
    } else if (step === 'health') {
      const goalNum = parseInt(dailyGoal, 10);
      if (!dailyGoal || isNaN(goalNum) || goalNum < 5 || goalNum > 120) {
        setError('Please enter a daily goal between 5 and 120 minutes.');
        return;
      }
      setStep('goals');
    } else if (step === 'goals') {
      if (goals.length === 0) {
        setError('Please select at least one goal.');
        return;
      }
      if (!account) {return;}
      const profile: UserProfile = {
        userId: account.id,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        age: parseInt(age, 10),
        gender,
        fitnessLevel,
        goals,
        healthConditions: conditions,
        dailyGoalMinutes: parseInt(dailyGoal, 10),
        programExerciseIds: getDefaultProgram(fitnessLevel),
        prescribedBy: 'Self-enrolled',
        programType: getProgramType(fitnessLevel),
        memberSince: new Date().getFullYear().toString(),
      };
      await saveProfile(profile);
      setStep('done');
    }
  }

  if (step === 'done') {
    return (
      <View style={styles.doneContainer}>
        <View style={styles.doneCheckCircle}>
          <Check size={48} color="#FFFFFF" />
        </View>
        <Text style={styles.doneTitle}>You're all set!</Text>
        <Text style={styles.doneName}>Welcome, {firstName}!</Text>
        <Text style={styles.doneSubtitle}>
          Your personalized exercise program is ready. Let's get moving!
        </Text>
        {/* Navigation happens automatically via auth state change */}
      </View>
    );
  }

  return (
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
            Step {STEPS.indexOf(step) + 1} of {STEPS.length - 1}
          </Text>
        </View>

        <ProgressBar step={step} />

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
                    <Text
                      style={[
                        styles.optionText,
                        gender === g && styles.optionSelectedText,
                      ]}>
                      {g === 'prefer_not_to_say'
                        ? 'Prefer not to say'
                        : g.charAt(0).toUpperCase() + g.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {step === 'health' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Health & Fitness</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Current fitness level</Text>
              {([
                {value: 'beginner', label: 'Beginner', desc: 'New or returning after a long break'},
                {value: 'intermediate', label: 'Intermediate', desc: 'Exercise occasionally, some base'},
                {value: 'advanced', label: 'Advanced', desc: 'Exercise regularly, good fitness'},
              ] as const).map(({value, label, desc}) => (
                <TouchableOpacity
                  key={value}
                  style={[
                    styles.fitnessOption,
                    fitnessLevel === value && styles.fitnessOptionSelected,
                  ]}
                  onPress={() => setFitnessLevel(value)}
                  activeOpacity={0.7}>
                  <Text
                    style={[
                      styles.fitnessLabel,
                      fitnessLevel === value && styles.fitnessLabelSelected,
                    ]}>
                    {label}
                  </Text>
                  <Text style={styles.fitnessDesc}>{desc}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Daily exercise goal (minutes)</Text>
              <TextInput
                style={styles.input}
                value={dailyGoal}
                onChangeText={setDailyGoal}
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Health conditions</Text>
              <View style={styles.optionGrid}>
                {HEALTH_CONDITIONS.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.conditionButton,
                      conditions.includes(c) && styles.conditionSelected,
                    ]}
                    onPress={() => toggleCondition(c)}
                    activeOpacity={0.7}>
                    <Text
                      style={[
                        styles.conditionText,
                        conditions.includes(c) && styles.conditionSelectedText,
                      ]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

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
                {goals.includes(g) && (
                  <Check size={20} color="#16A34A" style={styles.checkIcon} />
                )}
                <Text
                  style={[
                    styles.goalText,
                    goals.includes(g) && styles.goalSelectedText,
                  ]}>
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
              onPress={() => setStep(STEPS[STEPS.indexOf(step) - 1] as Step)}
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
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  container: {flex: 1, backgroundColor: '#EFF6FF'},
  content: {padding: 24, paddingBottom: 48},
  header: {marginBottom: 16},
  title: {fontSize: 32, fontWeight: 'bold', color: '#111827'},
  subtitle: {fontSize: 18, color: '#6B7280', marginTop: 4},
  progressBar: {flexDirection: 'row', gap: 8, marginBottom: 28},
  progressSegment: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E5E7EB',
  },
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
  fitnessOption: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  fitnessOptionSelected: {borderColor: '#3B82F6', backgroundColor: '#EFF6FF'},
  fitnessLabel: {fontSize: 20, fontWeight: 'bold', color: '#111827'},
  fitnessLabelSelected: {color: '#2563EB'},
  fitnessDesc: {fontSize: 16, color: '#6B7280', marginTop: 2},
  conditionButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  conditionSelected: {borderColor: '#3B82F6', backgroundColor: '#EFF6FF'},
  conditionText: {fontSize: 16, color: '#374151'},
  conditionSelectedText: {color: '#2563EB', fontWeight: '600'},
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
  checkIcon: {},
  goalText: {fontSize: 20, color: '#1F2937', flex: 1},
  goalSelectedText: {color: '#15803D', fontWeight: '600'},
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FECACA',
    padding: 16,
    marginTop: 16,
  },
  errorText: {fontSize: 18, color: '#DC2626'},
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
  doneContainer: {
    flex: 1,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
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
  doneTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  doneName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 12,
  },
  doneSubtitle: {
    fontSize: 22,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 32,
  },
});
