import { useParams, Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft, Play, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { getExerciseById } from "@shared/data/exercises";
import { useAuth } from "@/app/context/AuthContext";

export function ExerciseDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addCompletion, isTodayCompleted, refreshCompletions } = useAuth();

  const exercise = id ? getExerciseById(id) : undefined;
  const completed = id ? isTodayCompleted(id) : false;

  const backHref = location.state?.from ?? "/my-program";
  const backLabel = location.state?.fromLabel ?? "Back to Program";

  if (!exercise) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <p className="text-2xl text-gray-700">Exercise not found.</p>
      </div>
    );
  }

  function handleMarkComplete() {
    if (!id || completed) return;
    const durationMinutes = parseInt(exercise!.duration) || 5;
    addCompletion(id, durationMinutes);
    refreshCompletions();
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Back Button */}
      <Link
        to={backHref}
        className="inline-flex items-center gap-3 text-2xl text-blue-600 font-semibold mb-8 hover:text-blue-800"
      >
        <ArrowLeft className="w-8 h-8" />
        {backLabel}
      </Link>

      {/* Exercise Header */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-blue-400">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          {exercise.name}
        </h2>
        <div className="flex flex-wrap gap-4 mb-6">
          <span className="bg-blue-100 text-blue-700 px-5 py-2 rounded-full text-xl font-semibold">
            ⏱️ {exercise.duration}
          </span>
          <span className="bg-purple-100 text-purple-700 px-5 py-2 rounded-full text-xl font-semibold">
            {exercise.difficulty}
          </span>
          <span className="bg-orange-100 text-orange-700 px-5 py-2 rounded-full text-xl font-semibold">
            {exercise.bodyPart}
          </span>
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
        <p className="text-2xl text-gray-700 mb-6">{exercise.description}</p>
      </div>

      {/* Video Player Section */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-gray-200">
        <h3 className="text-3xl font-bold text-gray-900 mb-6">Video Guide</h3>
        <div className="bg-gray-900 rounded-2xl aspect-video flex items-center justify-center mb-6">
          <button className="bg-blue-500 hover:bg-blue-600 rounded-full p-8 transition-colors">
            <Play className="w-20 h-20 text-white" fill="white" />
          </button>
        </div>
        <div className="flex gap-4">
          <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-8 py-5 rounded-2xl text-2xl font-bold transition-colors">
            ▶️ Play Video
          </button>
          <button className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 px-8 py-5 rounded-2xl text-2xl font-bold transition-colors">
            ⏸️ Pause
          </button>
        </div>
      </div>

      {/* Step-by-Step Instructions */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-green-400">
        <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <Clock className="w-10 h-10 text-green-500" />
          Step-by-Step Instructions
        </h3>
        <ol className="space-y-4">
          {exercise.steps.map((step, index) => (
            <li key={index} className="flex gap-4 items-start">
              <span className="bg-green-500 text-white rounded-full w-12 h-12 flex items-center justify-center text-2xl font-bold flex-shrink-0">
                {index + 1}
              </span>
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

      {/* Mark as Complete */}
      <button
        onClick={handleMarkComplete}
        disabled={completed}
        className={`w-full py-6 rounded-2xl text-2xl font-bold transition-all border-4 ${
          completed
            ? "bg-green-500 text-white border-green-600 cursor-default"
            : "bg-white text-gray-900 border-gray-300 hover:border-green-500 hover:bg-green-50"
        }`}
      >
        {completed ? (
          <span className="flex items-center justify-center gap-3">
            <CheckCircle2 className="w-10 h-10" />
            Completed Today! Great Job! ✓
          </span>
        ) : (
          "Mark as Complete"
        )}
      </button>
    </div>
  );
}
