import { useParams, Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft, CheckCircle2, Clock, AlertCircle, Plus, Minus, X, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { getExerciseById } from "@shared/data/exercises";
import { useAuth } from "@/app/context/AuthContext";
import { fetchVideoUrl } from "@/shared/services/videoApi";

const EXERCISE_VIDEO_MAP: Record<string, number> = {
  "ce-1": 1,
};

const LBS_OPTIONS = [
  0,
  ...Array.from({ length: 40 }, (_, i) => parseFloat(((i + 1) * 2.5).toFixed(1))),
  ...Array.from({ length: 40 }, (_, i) => 105 + i * 5),
];

type SetRow = { reps: number; weight: number; done: boolean };

export function ExerciseDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addCompletion, removeCompletion, isTodayCompleted, refreshCompletions } = useAuth();
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [sets, setSets] = useState<SetRow[]>([{ reps: 10, weight: 0, done: false }]);
  const [weightPickerIndex, setWeightPickerIndex] = useState<number | null>(null);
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
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  useEffect(() => {
    const videoId = id ? EXERCISE_VIDEO_MAP[id] : undefined;
    if (!videoId) return;
    setVideoLoading(true);
    setVideoError(false);
    fetchVideoUrl(videoId)
      .then((res) => setVideoUrl(res.videoUrl))
      .catch(() => setVideoError(true))
      .finally(() => setVideoLoading(false));
  }, [id]);

  const exercise = id ? getExerciseById(id) : undefined;
  const completed = id ? isTodayCompleted(id) : false;
  const backHref = location.state?.from ?? "/my-program";
  const backLabel = location.state?.fromLabel ?? "Back to Program";

  const completedSets = sets.filter(s => s.done);
  const canLog = completedSets.length > 0;

  if (!exercise) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <p className="text-2xl text-gray-700">Exercise not found.</p>
      </div>
    );
  }

  function adjustReps(index: number, delta: number) {
    setSets(prev => prev.map((s, i) => i === index ? { ...s, reps: Math.max(1, s.reps + delta) } : s));
  }

  function setWeightForSet(index: number, value: number) {
    setSets(prev => prev.map((s, i) => i === index ? { ...s, weight: value } : s));
  }

  function toggleSetDone(index: number) {
    setSets(prev => prev.map((s, i) => i === index ? { ...s, done: !s.done } : s));
  }

  function addSet() {
    const last = sets[sets.length - 1];
    setSets(prev => [...prev, { reps: last.reps, weight: last.weight, done: false }]);
  }

  function removeSet(index: number) {
    if (sets.length <= 1) return;
    setSets(prev => prev.filter((_, i) => i !== index));
  }

  async function handleLogWorkout() {
    if (!id || !canLog) return;
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
    const setsPayload = completedSets.map((s, i) => ({
      setNumber: i + 1,
      reps: s.reps,
      weight: s.weight > 0 ? s.weight : undefined,
    }));
    await addCompletion(id, durationMinutes, setsPayload);
    await refreshCompletions();
  }

  async function handleUndo() {
    if (!id) return;
    await removeCompletion(id);
    await refreshCompletions();
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    setExerciseStarted(false);
    setElapsedSeconds(0);
    setSets([{ reps: 10, weight: 0, done: false }]);
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <Link
        to={backHref}
        className="inline-flex items-center gap-3 text-2xl text-blue-600 font-semibold mb-8 hover:text-blue-800"
      >
        <ArrowLeft className="w-8 h-8" />
        {backLabel}
      </Link>

      {/* Header */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-blue-400">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">{exercise.name}</h2>
        <div className="flex flex-wrap gap-4 mb-6">
          <span className="bg-blue-100 text-blue-700 px-5 py-2 rounded-full text-xl font-semibold">⏱️ {exercise.duration}</span>
          <span className="bg-purple-100 text-purple-700 px-5 py-2 rounded-full text-xl font-semibold">{exercise.difficulty}</span>
          <span className="bg-orange-100 text-orange-700 px-5 py-2 rounded-full text-xl font-semibold">{exercise.bodyPart}</span>
          {exercise.tags.map((tag) => (
            <button
              key={tag}
              onClick={() => navigate(`/tag/${encodeURIComponent(tag)}`)}
              className="bg-teal-100 text-teal-700 px-5 py-2 rounded-full text-xl font-semibold hover:bg-teal-200 transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>
        <p className="text-2xl text-gray-700">{exercise.description}</p>
      </div>

      {/* Video */}
      {EXERCISE_VIDEO_MAP[id!] && (
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-gray-200">
          <h3 className="text-3xl font-bold text-gray-900 mb-6">Video Guide</h3>
          <div className="bg-gray-900 rounded-2xl aspect-video flex items-center justify-center overflow-hidden">
            {videoLoading && <p className="text-white text-2xl">Loading video...</p>}
            {videoError && <p className="text-red-400 text-2xl">Failed to load video.</p>}
            {videoUrl && <video src={videoUrl} controls className="w-full h-full rounded-2xl" />}
          </div>
        </div>
      )}

      {/* Set Logger / Completed */}
      {completed ? (
        <div className="bg-green-50 rounded-3xl p-8 border-4 border-green-400 text-center mb-8">
          <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto mb-3" />
          <p className="text-3xl font-bold text-green-700">Logged Today!</p>
          <p className="text-xl text-gray-500 mt-2">Great work on this exercise.</p>
          <button onClick={handleUndo} className="mt-5 text-lg text-gray-400 underline hover:text-gray-600">
            Remove today's log
          </button>
        </div>
      ) : !exerciseStarted ? (
        <button
          onClick={() => setExerciseStarted(true)}
          className="w-full mb-8 bg-blue-600 hover:bg-blue-700 text-white rounded-3xl p-8 flex items-center justify-center gap-4 text-3xl font-bold shadow-lg transition-all active:scale-95"
        >
          <svg className="w-10 h-10 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          Start Exercise
        </button>
      ) : (
        <div className="bg-white rounded-3xl shadow-lg p-8 border-4 border-blue-200 mb-8">
          {/* Timer */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className="text-5xl font-bold text-gray-900 tabular-nums tracking-tight">{formatTime(elapsedSeconds)}</span>
          </div>

          {/* Overlay to close weight picker */}
          {weightPickerIndex !== null && (
            <div className="fixed inset-0 z-10" onClick={() => setWeightPickerIndex(null)} />
          )}

          {/* Column headers */}
          <div className="grid grid-cols-[40px_2fr_1fr_48px_24px] gap-3 mb-2 px-1">
            <span className="text-sm font-bold text-gray-500 text-center">SET</span>
            <span className="text-sm font-bold text-gray-500 text-center">REPS</span>
            <span className="text-sm font-bold text-gray-500 text-center">LBS</span>
            <span />
            <span />
          </div>

          {sets.map((set, index) => (
            <div
              key={index}
              className={`grid grid-cols-[40px_2fr_1fr_48px_24px] gap-3 items-center mb-3 px-1 py-2 rounded-xl transition-colors ${set.done ? "bg-green-50" : ""}`}
            >
              <span className="text-xl font-bold text-gray-600 text-center">{index + 1}</span>

              {/* Reps stepper */}
              <div className="flex items-center justify-center gap-2 border-2 border-gray-200 rounded-xl py-2">
                <button onClick={() => adjustReps(index, -1)} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-xl font-semibold w-8 text-center">{set.reps}</span>
                <button onClick={() => adjustReps(index, 1)} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800">
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Weight tap-to-pick */}
              <div className="relative">
                <button
                  onClick={() => setWeightPickerIndex(weightPickerIndex === index ? null : index)}
                  className={`w-full flex items-center justify-center gap-1 border-2 rounded-xl py-3 text-xl font-semibold transition-colors ${
                    weightPickerIndex === index ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <span>{set.weight}</span>
                  <ChevronDown className="w-4 h-4 text-gray-400 ml-1" />
                </button>
                {weightPickerIndex === index && (
                  <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border-2 border-blue-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                    {LBS_OPTIONS.map(val => (
                      <button
                        key={val}
                        onClick={() => { setWeightForSet(index, val); setWeightPickerIndex(null); }}
                        className={`w-full px-4 py-2 text-lg font-semibold text-left hover:bg-blue-50 transition-colors ${
                          set.weight === val ? "bg-blue-100 text-blue-700" : "text-gray-700"
                        }`}
                      >
                        {val} lbs
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Done toggle */}
              <button
                onClick={() => toggleSetDone(index)}
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${
                  set.done ? "bg-green-500 border-green-600" : "border-gray-300 hover:border-green-400"
                }`}
              >
                {set.done && <CheckCircle2 className="w-6 h-6 text-white" />}
              </button>

              {/* Remove set */}
              {sets.length > 1 ? (
                <button onClick={() => removeSet(index)} className="text-gray-300 hover:text-red-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              ) : <span />}
            </div>
          ))}

          <button
            onClick={addSet}
            className="flex items-center gap-2 text-blue-600 font-bold text-lg mt-2 hover:text-blue-800"
          >
            <Plus className="w-5 h-5" />
            Add Set
          </button>

          <button
            onClick={handleLogWorkout}
            disabled={!canLog}
            className={`w-full mt-6 py-5 rounded-2xl text-2xl font-bold transition-all ${
              canLog
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            {canLog ? `Log ${completedSets.length} Set${completedSets.length !== 1 ? "s" : ""}` : "Check off a set to log"}
          </button>
        </div>
      )}

      {/* Steps */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-green-400">
        <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <Clock className="w-10 h-10 text-green-500" />
          Step-by-Step Instructions
        </h3>
        <ol className="space-y-4">
          {exercise.steps.map((step, index) => (
            <li key={index} className="flex gap-4 items-start">
              <span className="bg-green-500 text-white rounded-full w-12 h-12 flex items-center justify-center text-2xl font-bold flex-shrink-0">{index + 1}</span>
              <p className="text-2xl text-gray-800 pt-2">{step}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Benefits */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-purple-400">
        <h3 className="text-3xl font-bold text-gray-900 mb-6">Benefits</h3>
        <ul className="space-y-4">
          {exercise.benefits.map((benefit, index) => (
            <li key={index} className="flex gap-4 items-center">
              <CheckCircle2 className="w-10 h-10 text-purple-500 flex-shrink-0" />
              <p className="text-2xl text-gray-800">{benefit}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Safety Tips */}
      <div className="bg-yellow-50 rounded-3xl shadow-lg p-8 mb-8 border-4 border-yellow-400">
        <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <AlertCircle className="w-10 h-10 text-yellow-600" />
          Safety Tips
        </h3>
        <ul className="space-y-4">
          {exercise.tips.map((tip, index) => (
            <li key={index} className="flex gap-4 items-center">
              <span className="text-2xl">⚠️</span>
              <p className="text-2xl text-gray-800">{tip}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
