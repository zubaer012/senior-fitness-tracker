import { useParams, useLocation, Link, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { getExercisesByCategory, categories } from "@shared/data/exercises";
import type { CategoryId } from "@shared/data/exercises";

const colorMap = {
  blue: {
    border: "border-blue-400",
    bg: "bg-blue-50",
    text: "text-blue-700",
    hover: "hover:border-blue-600",
  },
  green: {
    border: "border-green-400",
    bg: "bg-green-50",
    text: "text-green-700",
    hover: "hover:border-green-600",
  },
  purple: {
    border: "border-purple-400",
    bg: "bg-purple-50",
    text: "text-purple-700",
    hover: "hover:border-purple-600",
  },
  orange: {
    border: "border-orange-400",
    bg: "bg-orange-50",
    text: "text-orange-700",
    hover: "hover:border-orange-600",
  },
};

export function CategoryExercises() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const category = categories.find((c) => c.id === id);
  const exercises = id
    ? getExercisesByCategory(id as CategoryId)
    : [];

  const color =
    (location.state?.color as keyof typeof colorMap) ??
    category?.color ??
    "blue";
  const colors = colorMap[color];

  if (!category) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <p className="text-2xl text-gray-700">Category not found.</p>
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
          {category.name}
        </h2>
        <p className="text-2xl text-gray-600">
          {exercises.length} exercises available
        </p>
      </div>

      {/* Exercise List */}
      <div className="grid grid-cols-1 gap-4">
        {exercises.map((exercise) => (
          <Link
            key={exercise.id}
            to={`/exercise/${exercise.id}`}
            state={{ from: `/category/${id}`, fromLabel: `Back to ${category.name}` }}
            className={`bg-white rounded-2xl shadow-md p-6 border-4 ${colors.border} ${colors.hover} transition-all hover:shadow-lg`}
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
                  {exercise.tags.slice(0, 2).map((tag) => (
                    <button
                      key={tag}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/tag/${encodeURIComponent(tag)}`);
                      }}
                      className="bg-teal-100 text-teal-700 px-4 py-1 rounded-full font-semibold hover:bg-teal-200 transition-colors cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
              <button
                className={`${colors.bg} ${colors.text} px-6 py-3 rounded-xl text-xl font-bold hover:opacity-80 transition-opacity ml-4`}
              >
                View →
              </button>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
