import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Clock, ChevronRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { getExercisesByIds } from "@shared/data/exercises";
import type { ExerciseRecord } from "@shared/data/exercises";

type ExerciseWithCompletion = ExerciseRecord & { completed: boolean };

export function MyProgram() {
  const { profile, completions, isTodayCompleted, addCompletion, removeCompletion } = useAuth();
  const [exercisesState, setExercisesState] = useState<ExerciseWithCompletion[]>([]);

  useEffect(() => {
    if (!profile) return;
    setExercisesState(
      getExercisesByIds(profile.programExerciseIds).map(ex => ({
        ...ex,
        completed: isTodayCompleted(ex.id),
      }))
    );
  }, [profile, completions]);

  if (!profile) return null;

  const handleToggle = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
    e.stopPropagation();
    setExercisesState(prev =>
      prev.map(ex => {
        if (ex.id !== id) return ex;
        const nowCompleted = !ex.completed;
        if (nowCompleted) {
          const durationMinutes = parseInt(ex.duration, 10) || 0;
          addCompletion(id, durationMinutes);
        } else {
            removeCompletion(id);
        }
        return { ...ex, completed: nowCompleted };
      })
    );
  };

  const totalMinutes = exercisesState.reduce(
    (acc, ex) => acc + parseInt(ex.duration),
    0
  );
  const completedCount = exercisesState.filter(ex => ex.completed).length;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Program Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-3xl shadow-lg p-8 mb-8 text-white border-4 border-blue-700">
        <h2 className="text-4xl font-bold mb-4">Your Daily Program</h2>
        <p className="text-2xl mb-6">
          {profile.programType}
        </p>
        <div className="flex gap-8 items-center">
          <div className="flex items-center gap-3">
            <Clock className="w-10 h-10" />
            <div>
              <p className="text-xl opacity-90">Total Time</p>
              <p className="text-3xl font-bold">{totalMinutes} minutes</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-10 h-10" />
            <div>
              <p className="text-xl opacity-90">Completed Today</p>
              <p className="text-3xl font-bold">
                {completedCount}/{exercisesState.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Exercise List */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <button className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
            <ChevronRight className="w-4 h-4 text-white" />
          </button>
          <h3 className="text-3xl font-bold text-gray-900">
            Today's Exercises
          </h3>
        </div>
        {exercisesState.map((exercise) => (
          <Link
            key={exercise.id}
            to={`/exercise/${exercise.id}`}
            state={{ from: "/my-program", fromLabel: "Back to Program" }}
            className={`block bg-white rounded-2xl shadow-md p-6 border-4 transition-all hover:shadow-lg ${
              exercise.completed
                ? "border-green-300 bg-green-50"
                : "border-gray-200 hover:border-blue-400"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div
                  onClick={(e) => {
                    e.preventDefault(); // Stop Link navigation
                    handleToggle(e as any, exercise.id);
                  }}
                  className={`
                    w-12 h-12 rounded-full border-4 flex items-center justify-center transition-all cursor-pointer flex-shrink-0
                    ${exercise.completed
                      ? "bg-green-500 border-green-600 shadow-inner"
                      : "bg-white border-gray-300 hover:border-blue-400"
                    }
                  `}
                >
                  {exercise.completed && (
                    <CheckCircle2 className="w-10 h-10 text-white animate-in zoom-in duration-200" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">
                    {exercise.name}
                  </h4>
                  <div className="flex flex-wrap gap-3 text-lg text-gray-600">
                    <span className="bg-blue-100 text-blue-700 px-4 py-1 rounded-full font-semibold">
                      {exercise.duration}
                    </span>
                    <span className="bg-purple-100 text-purple-700 px-4 py-1 rounded-full font-semibold">
                      {exercise.difficulty}
                    </span>
                    <span className="bg-orange-100 text-orange-700 px-4 py-1 rounded-full font-semibold">
                      {exercise.bodyPart}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight className="w-10 h-10 text-gray-400 flex-shrink-0" />
            </div>
          </Link>
        ))}
      </div>

      {/* Encouragement Box */}
      {completedCount === exercisesState.length && exercisesState.length > 0 ? (
        <div className="mt-8 bg-green-500 rounded-2xl p-8 border-4 border-green-600">
          <p className="text-2xl text-white text-center font-semibold">
            🎉 Amazing! You've completed all exercises for today!
          </p>
        </div>
      ) : (
        <div className="mt-8 bg-yellow-50 rounded-2xl p-8 border-4 border-yellow-300">
          <p className="text-2xl text-gray-800 text-center font-semibold">
            💪 Keep it up! Every exercise counts toward your health goals.
          </p>
        </div>
      )}
    </div>
  );
}
