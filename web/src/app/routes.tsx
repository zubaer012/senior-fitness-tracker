import { createBrowserRouter } from "react-router";
import { Home } from "./components/Home";
import { MyProgram } from "./components/MyProgram";
import { ExerciseLibrary } from "./components/ExerciseLibrary";
import { ExerciseDetail } from "./components/ExerciseDetail";
import { CategoryExercises } from "./components/CategoryExercises";
import { TagExercises } from "./components/TagExercises";
import { Profile } from "./components/Profile";
import { Layout } from "./components/Layout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "my-program", Component: MyProgram },
      { path: "exercise-library", Component: ExerciseLibrary },
      { path: "exercise/:id", Component: ExerciseDetail },
      { path: "category/:id", Component: CategoryExercises },
      { path: "tag/:tag", Component: TagExercises },
      { path: "profile", Component: Profile },
    ],
  },
]);
