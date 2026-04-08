import { Link } from "react-router";
import { Calendar, Play, TrendingUp, Trophy } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";

export function Home() {
  const { profile, getWeeklyStats } = useAuth();
  const stats = getWeeklyStats();

  if (!profile) return null;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Welcome Section */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-gray-200">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Welcome back, {profile.firstName}!
        </h2>
        <p className="text-2xl text-gray-700 mb-6">
          Ready to stay active today?
        </p>
        <div className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl text-gray-600 mb-2">Today's Goal</p>
              <p className="text-3xl font-bold text-blue-600">
                {profile.dailyGoalMinutes} minutes of exercise
              </p>
            </div>
            <Calendar className="w-16 h-16 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link
          to="/my-program"
          className="bg-white rounded-3xl shadow-lg p-8 border-4 border-blue-400 hover:border-blue-600 hover:shadow-xl transition-all"
        >
          <div className="flex items-start gap-4">
            <div className="bg-blue-500 rounded-2xl p-4">
              <Play className="w-12 h-12 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Start Today's Program
              </h3>
              <p className="text-xl text-gray-600">
                Your personalized exercises
              </p>
            </div>
          </div>
        </Link>

        <Link
          to="/exercise-library"
          className="bg-white rounded-3xl shadow-lg p-8 border-4 border-green-400 hover:border-green-600 hover:shadow-xl transition-all"
        >
          <div className="flex items-start gap-4">
            <div className="bg-green-500 rounded-2xl p-4">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Browse Exercises
              </h3>
              <p className="text-xl text-gray-600">
                Explore all available workouts
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* Progress Section */}
      <div className="bg-white rounded-3xl shadow-lg p-8 border-4 border-gray-200">
        <div className="flex items-center gap-4 mb-6">
          <TrendingUp className="w-12 h-12 text-green-500" />
          <h3 className="text-3xl font-bold text-gray-900">Your Progress This Week</h3>
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div className="text-center p-6 bg-green-50 rounded-2xl border-2 border-green-200">
            <p className="text-5xl font-bold text-green-600 mb-2">{stats.daysActive}</p>
            <p className="text-xl text-gray-700">Days active</p>
          </div>
          <div className="text-center p-6 bg-blue-50 rounded-2xl border-2 border-blue-200">
            <p className="text-5xl font-bold text-blue-600 mb-2">{stats.exercisesDone}</p>
            <p className="text-xl text-gray-700">Exercises done</p>
          </div>
          <div className="text-center p-6 bg-purple-50 rounded-2xl border-2 border-purple-200">
            <p className="text-5xl font-bold text-purple-600 mb-2">{stats.minutesTotal}</p>
            <p className="text-xl text-gray-700">Minutes total</p>
          </div>
        </div>
        {stats.exercisesDone === 0 && (
          <p className="text-center text-xl text-gray-500 mt-6">
            No exercises completed yet this week. Let's get started!
          </p>
        )}
      </div>
    </div>
  );
}
