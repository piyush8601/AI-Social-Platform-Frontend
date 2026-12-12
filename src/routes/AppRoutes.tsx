import { createHashRouter } from "react-router-dom";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { SetupDashboard } from "../features/dashboard/pages/SetupDashboard";

export const router = createHashRouter([
  {
    element: <DashboardLayout />,
    children: [
      { path: "/", element: <SetupDashboard /> },
      {
        path: "/businesses",
        lazy: async () => ({
          Component: (
            await import("../features/businesses/pages/BusinessesPage")
          ).BusinessesPage,
        }),
      },
      {
        path: "/posts",
        lazy: async () => ({
          Component: (await import("../features/posts/pages/PostsPage"))
            .PostsPage,
        }),
      },
      {
        path: "/approvals",
        lazy: async () => ({
          Component: (await import("../features/approvals/pages/ApprovalsPage"))
            .ApprovalsPage,
        }),
      },
      {
        path: "/publishing",
        lazy: async () => ({
          Component: (
            await import("../features/publishing/pages/PublishingPage")
          ).PublishingPage,
        }),
      },
      {
        path: "/studio",
        lazy: async () => ({
          Component: (await import("../features/ai-studio/pages/AIStudioPage"))
            .AIStudioPage,
        }),
      },
    ],
  },
]);
