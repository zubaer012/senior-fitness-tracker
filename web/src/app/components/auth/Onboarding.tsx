import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';
import type { UserProfile, FitnessLevel } from '@shared/data/userDatabase';
import {
  GOAL_OPTIONS,
  HEALTH_CONDITIONS,
  getDefaultProgram,
  getProgramType,
} from '@shared/data/userDatabase';

type Step = 'basic' | 'health' | 'goals' | 'done';

const STEPS: Step[] = ['basic', 'health', 'goals', 'done'];

function ProgressBar({ step }: { step: Step }) {
  const idx = STEPS.indexOf(step);
  return (
    <div className="flex gap-3 mb-8">
      {STEPS.slice(0, 3).map((s, i) => (
        <div
          key={s}
          className={`flex-1 h-3 rounded-full transition-colors ${
            i <= idx ? 'bg-blue-500' : 'bg-gray-200'
          }`}
        />
      ))}
    </div>
  );
}

export function Onboarding() {
  const { account, saveProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('basic');

  // Basic info
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<UserProfile['gender']>('prefer_not_to_say');

  // Health info
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('beginner');
  const [dailyGoal, setDailyGoal] = useState('20');
  const [conditions, setConditions] = useState<string[]>(['None of the above']);

  // Goals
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
    setGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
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
        setError('Please enter a valid age between 18 and 120.');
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
      // Save profile
      if (!account) return;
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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-2xl p-12 w-full max-w-md border-4 border-green-300 text-center">
          <div className="inline-flex items-center justify-center bg-green-500 rounded-full w-24 h-24 mb-6">
            <Check className="w-14 h-14 text-white" />
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">You're all set!</h2>
          <p className="text-2xl text-gray-600 mb-4">
            Welcome, <span className="font-bold text-blue-600">{firstName}</span>!
          </p>
          <p className="text-xl text-gray-500 mb-8">
            Your personalized exercise program is ready. Let's start moving!
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white text-2xl font-bold py-5 rounded-xl transition-colors"
          >
            Go to My Program
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-lg border-4 border-blue-200">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Set up your profile</h1>
          <p className="text-lg text-gray-500">
            Step {STEPS.indexOf(step) + 1} of {STEPS.length - 1}
          </p>
        </div>

        <ProgressBar step={step} />

        {step === 'basic' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Basic Information</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">First name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  placeholder="Margaret"
                  className="w-full px-4 py-4 text-xl border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">Last name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  placeholder="Johnson"
                  className="w-full px-4 py-4 text-xl border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">Age</label>
              <input
                type="number"
                value={age}
                onChange={e => setAge(e.target.value)}
                placeholder="72"
                min="18"
                max="120"
                className="w-full px-4 py-4 text-xl border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-3">Gender</label>
              <div className="grid grid-cols-2 gap-3">
                {(['male', 'female', 'other', 'prefer_not_to_say'] as const).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-4 rounded-xl text-lg font-semibold border-2 transition-colors ${
                      gender === g
                        ? 'bg-blue-500 text-white border-blue-500'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
                    }`}
                  >
                    {g === 'prefer_not_to_say' ? 'Prefer not to say' : g.charAt(0).toUpperCase() + g.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 'health' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Health & Fitness</h2>

            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-3">
                Current fitness level
              </label>
              <div className="space-y-3">
                {([
                  { value: 'beginner', label: 'Beginner', desc: 'New to exercise or returning after a long break' },
                  { value: 'intermediate', label: 'Intermediate', desc: 'Exercise occasionally, some fitness base' },
                  { value: 'advanced', label: 'Advanced', desc: 'Exercise regularly, good fitness level' },
                ] as const).map(({ value, label, desc }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFitnessLevel(value)}
                    className={`w-full p-4 rounded-xl text-left border-2 transition-colors ${
                      fitnessLevel === value
                        ? 'bg-blue-50 border-blue-500'
                        : 'bg-white border-gray-300 hover:border-blue-300'
                    }`}
                  >
                    <p className="text-xl font-bold text-gray-900">{label}</p>
                    <p className="text-base text-gray-500">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">
                Daily exercise goal (minutes)
              </label>
              <input
                type="number"
                value={dailyGoal}
                onChange={e => setDailyGoal(e.target.value)}
                min="5"
                max="120"
                className="w-full px-4 py-4 text-xl border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-3">
                Health conditions (select all that apply)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {HEALTH_CONDITIONS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCondition(c)}
                    className={`p-3 rounded-xl text-base font-semibold border-2 text-left transition-colors ${
                      conditions.includes(c)
                        ? 'bg-blue-50 border-blue-500 text-blue-700'
                        : 'bg-white border-gray-300 text-gray-700 hover:border-blue-300'
                    }`}
                  >
                    {conditions.includes(c) && <Check className="inline w-4 h-4 mr-1" />}
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 'goals' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Your Goals</h2>
            <p className="text-lg text-gray-500">Select everything that applies to you.</p>
            <div className="space-y-3">
              {GOAL_OPTIONS.map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGoal(g)}
                  className={`w-full p-4 rounded-xl text-left border-2 text-xl font-semibold transition-colors ${
                    goals.includes(g)
                      ? 'bg-green-50 border-green-500 text-green-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-green-300'
                  }`}
                >
                  {goals.includes(g) && <Check className="inline w-5 h-5 mr-2" />}
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border-2 border-red-300 rounded-xl p-4">
            <p className="text-xl text-red-700">{error}</p>
          </div>
        )}

        <div className="flex gap-4 mt-8">
          {step !== 'basic' && (
            <button
              type="button"
              onClick={() => setStep(STEPS[STEPS.indexOf(step) - 1] as Step)}
              className="flex items-center gap-2 px-6 py-4 rounded-xl border-2 border-gray-300 text-xl font-bold text-gray-700 hover:border-gray-400 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
              Back
            </button>
          )}
          <button
            type="button"
            onClick={nextStep}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-2xl font-bold py-4 rounded-xl transition-colors"
          >
            {step === 'goals' ? 'Finish Setup' : 'Continue'}
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
