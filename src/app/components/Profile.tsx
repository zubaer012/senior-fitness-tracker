import { User, Calendar, Award, Target, Settings } from "lucide-react";

export function Profile() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl shadow-lg p-8 mb-8 text-white border-4 border-blue-700">
        <div className="flex items-center gap-6 mb-6">
          <div className="bg-white rounded-full p-4">
            <User className="w-20 h-20 text-blue-500" />
          </div>
          <div>
            <h2 className="text-4xl font-bold mb-2">Margaret Johnson</h2>
            <p className="text-2xl opacity-90">Age: 72 • Member since 2024</p>
          </div>
        </div>
      </div>

      {/* Program Details */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-gray-200">
        <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <Target className="w-10 h-10 text-blue-500" />
          Your Program Details
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
            <span className="text-2xl text-gray-700">Prescribed by:</span>
            <span className="text-2xl font-bold text-gray-900">
              Dr. Sarah Smith
            </span>
          </div>
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
            <span className="text-2xl text-gray-700">Program Type:</span>
            <span className="text-2xl font-bold text-gray-900">
              Gentle Mobility & Strength
            </span>
          </div>
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
            <span className="text-2xl text-gray-700">Duration:</span>
            <span className="text-2xl font-bold text-gray-900">
              12 weeks (Week 3 of 12)
            </span>
          </div>
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
            <span className="text-2xl text-gray-700">Frequency:</span>
            <span className="text-2xl font-bold text-gray-900">
              5 days per week
            </span>
          </div>
        </div>
      </div>

      {/* Goals */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-green-400">
        <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <Award className="w-10 h-10 text-green-500" />
          Your Goals
        </h3>
        <ul className="space-y-4">
          <li className="p-4 bg-green-50 rounded-xl">
            <p className="text-2xl text-gray-800">
              ✓ Improve balance and prevent falls
            </p>
          </li>
          <li className="p-4 bg-green-50 rounded-xl">
            <p className="text-2xl text-gray-800">
              ✓ Increase leg and arm strength
            </p>
          </li>
          <li className="p-4 bg-green-50 rounded-xl">
            <p className="text-2xl text-gray-800">
              ✓ Maintain flexibility and mobility
            </p>
          </li>
          <li className="p-4 bg-green-50 rounded-xl">
            <p className="text-2xl text-gray-800">
              ✓ Build confidence in daily activities
            </p>
          </li>
        </ul>
      </div>

      {/* Schedule */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-purple-400">
        <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <Calendar className="w-10 h-10 text-purple-500" />
          Weekly Schedule
        </h3>
        <div className="space-y-3">
          {[
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
          ].map((day) => (
            <div
              key={day}
              className="flex justify-between items-center p-4 bg-purple-50 rounded-xl border-2 border-purple-200"
            >
              <span className="text-2xl font-bold text-gray-900">{day}</span>
              <span className="text-xl text-purple-700 bg-white px-4 py-2 rounded-lg font-semibold">
                20 minutes
              </span>
            </div>
          ))}
          {["Saturday", "Sunday"].map((day) => (
            <div
              key={day}
              className="flex justify-between items-center p-4 bg-gray-100 rounded-xl"
            >
              <span className="text-2xl font-bold text-gray-500">{day}</span>
              <span className="text-xl text-gray-500">Rest Day</span>
            </div>
          ))}
        </div>
      </div>

      {/* Settings */}
      <button className="w-full bg-white rounded-2xl shadow-md p-6 border-4 border-gray-300 hover:border-blue-400 transition-all flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Settings className="w-10 h-10 text-gray-600" />
          <span className="text-2xl font-bold text-gray-900">
            Settings & Preferences
          </span>
        </div>
        <span className="text-3xl text-gray-400">→</span>
      </button>
    </div>
  );
}
