import { createBrowserRouter } from "react-router-dom";

import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { ProjectOverviewPage } from "@/features/dashboard/pages/ProjectOverviewPage";
import { ProjectPage } from "@/features/dashboard/pages/ProjectPage";
import { EventsPage } from "@/features/events/pages/EventsPage";
import { LandingPage } from "@/features/landing/pages/LandingPage";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { RegisterPage } from "@/features/auth/pages/RegisterPage";
import { PrivateRoute } from "@/features/auth/routes/PrivateRoute";
import { PublicRoute } from "@/features/auth/routes/PublicRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    element: <PublicRoute />,
    children: [
      { path: "/signin", element: <LoginPage /> },
      { path: "/signup", element: <RegisterPage /> },
    ],
  },
  {
    element: <PrivateRoute />,
    children: [
      { path: "/dashboard", element: <DashboardPage /> },
      {
        path: "/project/:projectId",
        element: <ProjectPage />,
        children: [
          { index: true, element: <ProjectOverviewPage /> },
          { path: "events", element: <EventsPage /> },
        ],
      },
    ],
  },
]);
