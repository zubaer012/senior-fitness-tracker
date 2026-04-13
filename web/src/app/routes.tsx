import { createBrowserRouter, Navigate } from "react-router";
import { Home } from "./components/Home";
import { MyProgram } from "./components/MyProgram";
import { ExerciseLibrary } from "./components/ExerciseLibrary";
import { ExerciseDetail } from "./components/ExerciseDetail";
import { CategoryExercises } from "./components/CategoryExercises";
import { TagExercises } from "./components/TagExercises";
import { Profile } from "./components/Profile";
import { VideoLibrary } from "./components/VideoLibrary";
import { VideoUpload } from "./components/VideoUpload";
import { Layout } from "./components/Layout";
import { Login } from "./components/auth/Login";
import { Signup } from "./components/auth/Signup";
import { Onboarding } from "./components/auth/Onboarding";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

export const router = createBrowserRouter([
  // Auth routes (no layout)
  { path: "/login", Component: Login },
  { path: "/signup", Component: Signup },
  { path: "/onboarding", Component: Onboarding },

  // Protected app routes (with layout)
  {
    path: "/",
    element: <ProtectedRoute><Layout /></ProtectedRoute>,
    children: [
      { index: true, Component: Home },
      { path: "my-program", Component: MyProgram },
      { path: "exercise-library", Component: ExerciseLibrary },
      { path: "exercise/:id", Component: ExerciseDetail },
      { path: "category/:id", Component: CategoryExercises },
      { path: "tag/:tag", Component: TagExercises },
      { path: "video-library", Component: VideoLibrary },
      { path: "video-upload", Component: VideoUpload },
      { path: "profile", Component: Profile },
    ],
  },

  // Fallback
  { path: "*", element: <Navigate to="/" replace /> },
]);
