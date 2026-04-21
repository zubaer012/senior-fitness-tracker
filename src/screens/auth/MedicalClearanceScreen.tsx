import React, {useEffect, useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, AppState, ScrollView} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {AlertTriangle, CheckCircle2, RotateCcw, ChevronLeft} from 'lucide-react-native';
import {useAuth} from '../../context/AuthContext';

const PARQ_QUESTIONS = [
  'Has your doctor ever said that you have a heart condition and that you should only do physical activity recommended by a doctor?',
  'Do you feel pain in your chest when you do physical activity?',
  'In the past month, have you had chest pain when you were NOT doing physical activity?',
  'Do you lose your balance because of dizziness, or do you ever lose consciousness?',
  'Do you have a bone or joint problem that could be worsened by a change in your physical activity?',
  'Is your doctor currently prescribing drugs (e.g., water pills) for your blood pressure or heart condition?',
  'Do you know of any other reason why you should not do physical activity?',
];

export default function MedicalClearanceScreen() {
  const {updateMedicalStatus, logout} = useAuth();
  const [retaking, setRetaking] = useState(false);
  const [answers, setAnswers] = useState<(boolean | null)[]>(Array(PARQ_QUESTIONS.length).fill(null));
  const [retakeError, setRetakeError] = useState('');

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'background' || state === 'inactive') {
        logout();
      }
    });
    return () => sub.remove();
  }, [logout]);

  async function handleCleared() {
    await updateMedicalStatus('cleared');
  }

  function startRetake() {
    setAnswers(Array(PARQ_QUESTIONS.length).fill(null));
    setRetakeError('');
    setRetaking(true);
  }

  async function submitRetake() {
    if (answers.some(a => a === null)) {
      setRetakeError('Please answer all questions before submitting.');
      return;
    }
    const anyYes = answers.some(a => a === true);
    if (anyYes) {
      setRetakeError('You answered YES to one or more questions. Medical clearance is still required.');
      return;
    }
    await updateMedicalStatus('not_required');
    // AppNavigator will route to MainTabs
  }

  if (retaking) {
    return (
      <SafeAreaView style={styles.flex}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity style={styles.backRow} onPress={() => setRetaking(false)} activeOpacity={0.7}>
            <ChevronLeft size={22} color="#374151" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <Text style={styles.retakeTitle}>Retake Questionnaire</Text>
          <Text style={styles.retakeSubtitle}>Answer all 7 questions honestly.</Text>

          {PARQ_QUESTIONS.map((q, i) => (
            <View key={i} style={styles.parqCard}>
              <Text style={styles.parqNumber}>Q{i + 1}</Text>
              <Text style={styles.parqQuestion}>{q}</Text>
              <View style={styles.parqButtons}>
                <TouchableOpacity
                  style={[styles.parqBtn, answers[i] === true && styles.parqBtnYes]}
                  onPress={() => setAnswers(prev => prev.map((a, j) => j === i ? true : a))}
                  activeOpacity={0.7}>
                  <Text style={[styles.parqBtnText, answers[i] === true && styles.parqBtnTextSelected]}>YES</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.parqBtn, answers[i] === false && styles.parqBtnNo]}
                  onPress={() => setAnswers(prev => prev.map((a, j) => j === i ? false : a))}
                  activeOpacity={0.7}>
                  <Text style={[styles.parqBtnText, answers[i] === false && styles.parqBtnTextSelected]}>NO</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {retakeError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{retakeError}</Text>
            </View>
          ) : null}

          <TouchableOpacity style={styles.submitBtn} onPress={submitRetake} activeOpacity={0.85}>
            <Text style={styles.submitBtnText}>Submit Answers</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.cardWrapper}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <AlertTriangle size={48} color="#FFFFFF" />
          </View>

          <Text style={styles.title}>Medical Clearance Required</Text>

          <Text style={styles.body}>
            Based on your answers, we recommend you consult your doctor before
            starting a physical activity program.
          </Text>

          <Text style={styles.body}>
            Please speak with your physician and obtain clearance before using
            this app. Once your doctor confirms it is safe for you to exercise,
            tap the button below.
          </Text>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              ⚕️ Show this screen to your doctor if needed. This questionnaire
              is based on the standard PAR-Q (Physical Activity Readiness
              Questionnaire).
            </Text>
          </View>

          <TouchableOpacity style={styles.clearedBtn} onPress={handleCleared} activeOpacity={0.85}>
            <CheckCircle2 size={24} color="#FFFFFF" />
            <Text style={styles.clearedBtnText}>I Have Received Medical Clearance</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.retakeBtn} onPress={startRetake} activeOpacity={0.7}>
            <RotateCcw size={16} color="#6B7280" />
            <Text style={styles.retakeBtnText}>Retake questionnaire</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: '#F9FAFB'},
  scroll: {flex: 1, backgroundColor: '#F9FAFB'},
  scrollContent: {padding: 24, paddingBottom: 48},
  backRow: {flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 20},
  backText: {fontSize: 18, fontWeight: '600', color: '#374151'},
  retakeTitle: {fontSize: 28, fontWeight: 'bold', color: '#111827', marginBottom: 6},
  retakeSubtitle: {fontSize: 16, color: '#6B7280', marginBottom: 24},
  parqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    padding: 16,
    gap: 12,
    marginBottom: 14,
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
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FECACA',
    padding: 16,
    marginBottom: 16,
  },
  errorText: {fontSize: 16, color: '#DC2626'},
  submitBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnText: {fontSize: 20, fontWeight: 'bold', color: '#FFFFFF'},
  // Clearance screen
  container: {flex: 1, backgroundColor: '#FEF2F2'},
  cardWrapper: {flexGrow: 1, justifyContent: 'center', padding: 24},
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FECACA',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  iconCircle: {
    backgroundColor: '#EF4444',
    borderRadius: 999,
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {fontSize: 26, fontWeight: 'bold', color: '#111827', textAlign: 'center', marginBottom: 16},
  body: {fontSize: 17, color: '#374151', textAlign: 'center', lineHeight: 26, marginBottom: 12},
  infoBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    padding: 14,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  infoText: {fontSize: 15, color: '#1D4ED8', lineHeight: 22, textAlign: 'center'},
  clearedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#16A34A',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    width: '100%',
    marginTop: 4,
    shadowColor: '#16A34A',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  clearedBtnText: {fontSize: 18, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'center'},
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 20,
    padding: 8,
  },
  retakeBtnText: {fontSize: 16, color: '#6B7280'},
});
