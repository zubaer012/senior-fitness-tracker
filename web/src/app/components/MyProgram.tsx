import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Clock, ChevronRight, CheckCircle2 } from "lucide-react";

export function MyProgram() {
  const [exercises, setExercises] = useState(() => {
      const saved = localStorage.getItem("my-daily-program");
      if (saved) return JSON.parse(saved);

      return [
        { id: "1", name: "Seated Marching", duration: "5 minutes", completed: false, difficulty: "Easy", bodyPart: "Legs" },
        { id: "2", name: "Arm Circles", duration: "3 minutes", completed: false, difficulty: "Easy", bodyPart: "Arms" },
        { id: "3", name: "Ankle Rotations", duration: "4 minutes", completed: false, difficulty: "Easy", bodyPart: "Ankles" },
        { id: "4", name: "Seated Knee Extensions", duration: "5 minutes", completed: false, difficulty: "Moderate", bodyPart: "Legs" },
        { id: "5", name: "Shoulder Rolls", duration: "3 minutes", completed: false, difficulty: "Easy", bodyPart: "Shoulders" },
     ];
  });

  useEffect(() => {
      localStorage.setItem("my-daily-program", JSON.stringify(exercises));
    }, [exercises]);

  const totalMinutes = exercises.reduce(
    (acc, ex) => acc + parseInt(ex.duration),
    0
  );
  const completedCount = exercises.filter((ex) => ex.completed).length;

  const handleToggle = (e, id) => {
      // 1. STOP the click from reaching the <Link>
      e.stopPropagation();

      // 2. Update the state
      setExercises(prev => prev.map(ex =>
        ex.id === id ? { ...ex, completed: !ex.completed } : ex
      ));
    };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Program Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-3xl shadow-lg p-8 mb-8 text-white border-4 border-blue-700">
        <h2 className="text-4xl font-bold mb-4">Your Daily Program</h2>
        <p className="text-2xl mb-6">Personalized for you by Dr. Smith</p>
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
              <p className="text-xl opacity-90">Completed</p>
              <p className="text-3xl font-bold">
                {completedCount}/{exercises.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Exercise List */}
      <div className="space-y-4">
        <h3 className="text-3xl font-bold text-gray-900 mb-6">
          Today's Exercises
        </h3>
        {exercises.map((exercise) => (
          <Link
            key={exercise.id}
            to={`/exercise/${exercise.id}`}
            className={`block bg-white rounded-2xl shadow-md p-6 border-4 transition-all hover:shadow-lg ${
              exercise.completed
                ? "border-green-300 bg-green-50"
                : "border-gray-200 hover:border-blue-400"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <input
                    type="checkbox"
                    checked={exercise.completed}
                    onChange={(e) => handleToggle(e, exercise.id)}
                    onClick={(e) => e.stopPropagation()} // Extra safety for some browsers
                    className="w-12 h-12 accent-green-500 cursor-pointer flex-shrink-0"
                />
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">
                    {exercise.name}
                  </h4>
                  <div className="flex gap-4 text-lg text-gray-600">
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
      <div className="mt-8 bg-yellow-50 rounded-2xl p-8 border-4 border-yellow-300">
        <p className="text-2xl text-gray-800 text-center font-semibold">
          💪 Great progress! Keep up the excellent work!
        </p>
      </div>
    </div>
  );
}
