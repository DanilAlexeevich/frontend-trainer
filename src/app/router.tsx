import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { HistoryPage } from "../pages/HistoryPage/HistoryPage";
import { HomePage } from "../pages/HomePage/HomePage";
import { QuizSetupPage } from "../pages/QuizSetupPage/QuizSetupPage";
import { QuizPage } from "../pages/QuizPage/QuizPage";
import { ResultPage } from "../pages/ResultPage/ResultPage";
import { TopicPage } from "../pages/TopicPage/TopicPage";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/topics/:topicId", element: <TopicPage /> },
      { path: "/quiz", element: <QuizPage /> },
      { path: "/quiz/setup", element: <QuizSetupPage /> },
      { path: "/result", element: <ResultPage /> },
      { path: "/history", element: <HistoryPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
