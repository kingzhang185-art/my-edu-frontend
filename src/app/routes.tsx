import { Navigate, createBrowserRouter } from "react-router-dom";
import HomePage from "./pages/Home";
import ResultsPage from "./pages/Results";
import WorkspacePage from "./pages/Workspace";

export function createAppRouter() {
  return createBrowserRouter([
    {
      path: "/",
      element: <HomePage />,
    },
    {
      path: "/workspace/:courseId?",
      element: <WorkspacePage />,
    },
    {
      path: "/results/:courseId",
      element: <ResultsPage />,
    },
    {
      path: "*",
      element: <Navigate to="/" replace />,
    },
  ]);
}
