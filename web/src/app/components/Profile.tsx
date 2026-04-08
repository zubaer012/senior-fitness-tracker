import { useState } from "react";
import { User, Calendar, Award, Target, Settings, LogOut, Edit3, Check, X } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { useNavigate } from "react-router";
import { GOAL_OPTIONS } from "@shared/data/userDatabase";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const weekends = ["Saturday", "Sunday"];

export function Profile() {
  const { profile, account, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [editGoals, setEditGoals] = useState<string[]>([]);
  const [editGoalMinutes, setEditGoalMinutes] = useState('');

  if (!profile || !account) return null;

  function startEdit() {
    setEditGoals([...profile!.goals]);
    setEditGoalMinutes(String(profile!.dailyGoalMinutes));
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
  }

  function saveEdit() {
    const mins = parseInt(editGoalMinutes, 10);
    if (!isNaN(mins) && mins >= 5 && mins <= 120) {
      updateProfile({ goals: editGoals, dailyGoalMinutes: mins });
    }
    setEditing(false);
  }

  function toggleGoal(g: string) {
    setEditGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const programDetails = [
    { label: "Prescribed by:", value: profile.prescribedBy },
    { label: "Program Type:", value: profile.programType },
    { label: "Fitness Level:", value: profile.fitnessLevel.charAt(0).toUpperCase() + profile.fitnessLevel.slice(1) },
    { label: "Member since:", value: profile.memberSince },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl shadow-lg p-8 mb-8 text-white border-4 border-blue-700">
        <div className="flex items-center gap-6 mb-4">
          <div className="bg-white rounded-full p-4">
            <User className="w-20 h-20 text-blue-500" />
          </div>
          <div>
            <h2 className="text-4xl font-bold mb-2">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="text-2xl opacity-90">
              Age: {profile.age} • Member since {profile.memberSince}
            </p>
            <p className="text-xl opacity-75 mt-1">{account.email}</p>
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
          {programDetails.map((item) => (
            <div
              key={item.label}
              className="flex justify-between items-center p-4 bg-gray-50 rounded-xl"
            >
              <span className="text-2xl text-gray-700">{item.label}</span>
              <span className="text-2xl font-bold text-gray-900">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Goals */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-green-400">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Award className="w-10 h-10 text-green-500" />
            Your Goals
          </h3>
          {!editing && (
            <button
              onClick={startEdit}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-lg font-semibold text-gray-700 transition-colors"
            >
              <Edit3 className="w-5 h-5" />
              Edit
            </button>
          )}
        </div>

        {editing ? (
          <div className="space-y-4">
            <div className="mb-4">
              <label className="block text-xl font-semibold text-gray-700 mb-2">
                Daily goal (minutes)
              </label>
              <input
                type="number"
                value={editGoalMinutes}
                onChange={e => setEditGoalMinutes(e.target.value)}
                min="5"
                max="120"
                className="w-full px-4 py-3 text-xl border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>
            <p className="text-lg font-semibold text-gray-700 mb-2">Goals:</p>
            <div className="space-y-2">
              {GOAL_OPTIONS.map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGoal(g)}
                  className={`w-full p-3 rounded-xl text-left text-xl border-2 transition-colors ${
                    editGoals.includes(g)
                      ? 'bg-green-50 border-green-500 text-green-700 font-semibold'
                      : 'bg-white border-gray-300 text-gray-600 hover:border-green-300'
                  }`}
                >
                  {editGoals.includes(g) && <Check className="inline w-5 h-5 mr-2" />}
                  {g}
                </button>
              ))}
            </div>
            <div className="flex gap-4 mt-4">
              <button
                onClick={cancelEdit}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl border-2 border-gray-300 text-xl font-bold text-gray-700 hover:border-gray-400"
              >
                <X className="w-5 h-5" /> Cancel
              </button>
              <button
                onClick={saveEdit}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-green-500 hover:bg-green-600 text-white text-xl font-bold"
              >
                <Check className="w-5 h-5" /> Save
              </button>
            </div>
          </div>
        ) : (
          <ul className="space-y-4">
            {profile.goals.map((goal, index) => (
              <li key={index} className="p-4 bg-green-50 rounded-xl">
                <p className="text-2xl text-gray-800">✓ {goal}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Schedule */}
      <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-4 border-purple-400">
        <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <Calendar className="w-10 h-10 text-purple-500" />
          Weekly Schedule
        </h3>
        <div className="space-y-3">
          {weekdays.map((day) => (
            <div
              key={day}
              className="flex justify-between items-center p-4 bg-purple-50 rounded-xl border-2 border-purple-200"
            >
              <span className="text-2xl font-bold text-gray-900">{day}</span>
              <span className="text-xl text-purple-700 bg-white px-4 py-2 rounded-lg font-semibold">
                {profile.dailyGoalMinutes} minutes
              </span>
            </div>
          ))}
          {weekends.map((day) => (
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

      {/* Settings placeholder */}
      <button className="w-full bg-white rounded-2xl shadow-md p-6 border-4 border-gray-300 hover:border-blue-400 transition-all flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <Settings className="w-10 h-10 text-gray-600" />
          <span className="text-2xl font-bold text-gray-900">
            Settings & Preferences
          </span>
        </div>
        <span className="text-3xl text-gray-400">→</span>
      </button>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full bg-red-50 rounded-2xl shadow-md p-6 border-4 border-red-200 hover:border-red-400 hover:bg-red-100 transition-all flex items-center gap-4"
      >
        <LogOut className="w-10 h-10 text-red-500" />
        <span className="text-2xl font-bold text-red-600">Sign Out</span>
      </button>
    </div>
  );
}
