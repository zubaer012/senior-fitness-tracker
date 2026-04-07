import { useParams, Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { getExercisesByTag } from "@shared/data/exercises";

export function TagExercises() {
  const { tag } = useParams<{ tag: string }>();
  const exercises = tag ? getExercisesByTag(tag) : [];

  if (!tag) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <p className="text-2xl text-gray-700">Tag not found.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Back Button */}
      <Link
        to="/exercise-library"
        className="inline-flex items-center gap-3 text-2xl text-blue-600 font-semibold mb-8 hover:text-blue-800"
      >
        <ArrowLeft className="w-8 h-8" />
        Back to Library
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">
          #{tag}
        </h2>
        <p className="text-2xl text-gray-600">
          {exercises.length} exercise{exercises.length !== 1 ? "s" : ""} found
        </p>
      </div>

      {exercises.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-8 text-center border-4 border-gray-200">
          <p className="text-2xl text-gray-500">No exercises found for this tag.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {exercises.map((exercise) => (
            <Link
              key={exercise.id}
              to={`/exercise/${exercise.id}`}
              state={{ from: `/tag/${tag}`, fromLabel: `Back to #${tag}` }}
              className="bg-white rounded-2xl shadow-md p-6 border-4 border-teal-400 hover:border-teal-600 transition-all hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">
                    {exercise.name}
                  </h4>
                  <div className="flex flex-wrap gap-3 text-lg">
                    <span className="bg-blue-100 text-blue-700 px-4 py-1 rounded-full font-semibold">
                      {exercise.duration}
                    </span>
                    <span className="bg-purple-100 text-purple-700 px-4 py-1 rounded-full font-semibold">
                      {exercise.difficulty}
                    </span>
                    {exercise.tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="bg-teal-100 text-teal-700 px-4 py-1 rounded-full font-semibold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <button className="bg-teal-50 text-teal-700 px-6 py-3 rounded-xl text-xl font-bold hover:opacity-80 transition-opacity ml-4">
                  View →
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
