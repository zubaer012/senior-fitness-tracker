import { Link } from "react-router";
import { Search } from "lucide-react";
import { useState } from "react";

export function ExerciseLibrary() {
  const [searchTerm, setSearchTerm] = useState("");

  const categories = [
    {
      name: "Chair Exercises",
      count: 12,
      color: "blue",
      exercises: [
        { id: "1", name: "Seated Marching" },
        { id: "2", name: "Arm Circles" },
        { id: "3", name: "Ankle Rotations" },
      ],
    },
    {
      name: "Balance",
      count: 8,
      color: "green",
      exercises: [
        { id: "6", name: "Standing Balance" },
        { id: "7", name: "Heel-Toe Walk" },
        { id: "8", name: "Single Leg Stand" },
      ],
    },
    {
      name: "Flexibility",
      count: 10,
      color: "purple",
      exercises: [
        { id: "9", name: "Neck Stretches" },
        { id: "10", name: "Shoulder Rolls" },
        { id: "11", name: "Gentle Back Stretch" },
      ],
    },
    {
      name: "Strength",
      count: 15,
      color: "orange",
      exercises: [
        { id: "4", name: "Seated Knee Extensions" },
        { id: "12", name: "Wall Push-ups" },
        { id: "13", name: "Bicep Curls" },
      ],
    },
  ];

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
        {categories.map((category) => {
          const colors = colorMap[category.color as keyof typeof colorMap];
          return (
            <div key={category.name}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-3xl font-bold text-gray-900">
                  {category.name}
                </h3>
                <span
                  className={`${colors.bg} ${colors.text} px-5 py-2 rounded-full text-xl font-bold`}
                >
                  {category.count} exercises
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {category.exercises.map((exercise) => (
                  <Link
                    key={exercise.id}
                    to={`/exercise/${exercise.id}`}
                    className={`bg-white rounded-2xl shadow-md p-6 border-4 ${colors.border} ${colors.hover} transition-all hover:shadow-lg`}
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-2xl font-bold text-gray-900">
                        {exercise.name}
                      </h4>
                      <button
                        className={`${colors.bg} ${colors.text} px-6 py-3 rounded-xl text-xl font-bold hover:opacity-80 transition-opacity`}
                      >
                        View Video →
                      </button>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
