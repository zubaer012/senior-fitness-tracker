import { Link, useNavigate } from "react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { categories, getExercisesByCategory } from "@shared/data/exercises";

const PREVIEW_COUNT = 3;

const colorMap = {
  blue: {
    border: "border-blue-400",
    bg: "bg-blue-50",
    text: "text-blue-700",
    hover: "hover:border-blue-600",
    viewAllBorder: "border-blue-300",
  },
  green: {
    border: "border-green-400",
    bg: "bg-green-50",
    text: "text-green-700",
    hover: "hover:border-green-600",
    viewAllBorder: "border-green-300",
  },
  purple: {
    border: "border-purple-400",
    bg: "bg-purple-50",
    text: "text-purple-700",
    hover: "hover:border-purple-600",
    viewAllBorder: "border-purple-300",
  },
  orange: {
    border: "border-orange-400",
    bg: "bg-orange-50",
    text: "text-orange-700",
    hover: "hover:border-orange-600",
    viewAllBorder: "border-orange-300",
  },
};

export function ExerciseLibrary() {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const enrichedCategories = categories.map((cat) => ({
    ...cat,
    exercises: getExercisesByCategory(cat.id),
  }));

  const filteredCategories = enrichedCategories
    .map((cat) => ({
      ...cat,
      exercises: cat.exercises.filter((ex) => {
        const lower = searchTerm.toLowerCase();
        return (
          ex.name.toLowerCase().includes(lower) ||
          ex.tags.some((t) => t.toLowerCase().includes(lower))
        );
      }),
    }))
    .filter((cat) => cat.exercises.length > 0 || searchTerm === "");

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Exercise Library
        </h2>
        <p className="text-2xl text-gray-600 mb-6">
          Browse all available exercises
        </p>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 w-8 h-8 text-gray-400" />
          <input
            type="text"
            placeholder="Search exercises..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-20 pr-6 py-5 text-2xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-8">
        {filteredCategories.map((category) => {
          const colors = colorMap[category.color as keyof typeof colorMap];
          const previewExercises = searchTerm
            ? category.exercises
            : category.exercises.slice(0, PREVIEW_COUNT);
          const hasMore =
            !searchTerm && category.exercises.length > PREVIEW_COUNT;

          return (
            <div key={category.id}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-3xl font-bold text-gray-900">
                  {category.name}
                </h3>
                <span
                  className={`${colors.bg} ${colors.text} px-5 py-2 rounded-full text-xl font-bold`}
                >
                  {category.exercises.length} exercises
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {previewExercises.map((exercise) => (
                  <Link
                    key={exercise.id}
                    to={`/exercise/${exercise.id}`}
                    state={{ from: "/exercise-library", fromLabel: "Back to Library" }}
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

                {hasMore && (
                  <Link
                    to={`/category/${category.id}`}
                    state={{ categoryName: category.name, color: category.color }}
                    className={`block text-center py-5 rounded-2xl border-4 border-dashed ${colors.viewAllBorder} ${colors.text} text-xl font-bold hover:opacity-80 transition-opacity`}
                  >
                    View all {category.exercises.length} exercises →
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
