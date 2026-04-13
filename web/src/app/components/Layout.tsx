import { Outlet, Link, useLocation } from "react-router";
import { Home, BookOpen, Video, Clapperboard, User } from "lucide-react";

export function Layout() {
  const location = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/my-program", icon: BookOpen, label: "My Program" },
    { path: "/exercise-library", icon: Video, label: "Exercises" },
    { path: "/video-library", icon: Clapperboard, label: "Video Library" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b-4 border-blue-500 px-6 py-6">
        <h1 className="text-4xl font-bold text-gray-900">SeniorFit</h1>
        <p className="text-xl text-gray-600 mt-1">Your Personal Exercise Guide</p>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-scroll">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t-4 border-gray-200 px-4 py-4">
        <div className="flex justify-around items-center max-w-4xl mx-auto">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center gap-2 px-6 py-3 rounded-xl transition-colors ${
                  isActive
                    ? "bg-blue-500 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-10 h-10" strokeWidth={2.5} />
                <span className="text-lg font-semibold">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
