import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import GlobalErrorFallback from "./components/GlobalErrorFallback/GlobalErrorFallback.jsx";
import LandingPage from "./features/landing/LandingPage.jsx";

import ProtectedRoute from "./features/auth/ProtectedRoute.jsx";
import { AuthProvider } from "./features/auth/AuthContext.jsx";

// Lazy load Dashboard feature pages
const DashboardLayout = lazy(() => import("./features/dashboard/DashboardLayout.jsx"));
const OverviewPulse = lazy(() => import("./features/dashboard/OverviewPulse.jsx"));
const ParcelExplorer = lazy(() => import("./features/dashboard/ParcelExplorer.jsx"));
const DealPipeline = lazy(() => import("./features/dashboard/DealPipeline.jsx"));
const AssemblageStudio = lazy(() => import("./features/dashboard/AssemblageStudio.jsx"));

const LoadingFallback = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#040816]">
    <div className="animate-pulse font-mono text-sm font-semibold text-sky-400">
      Loading Markit Workspace...
    </div>
  </div>
);

// Define the routing tree using the modern Data Router
const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
    errorElement: <GlobalErrorFallback />,
  },
  {
    element: <ProtectedRoute />,
    errorElement: <GlobalErrorFallback />,
    children: [
      {
        path: "/dashboard",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <DashboardLayout />
          </Suspense>
        ),
        children: [
          {
            index: true,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <OverviewPulse />
              </Suspense>
            ),
          },
          {
            path: "explorer",
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <ParcelExplorer />
              </Suspense>
            ),
          },
          {
            path: "pipeline",
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <DealPipeline />
              </Suspense>
            ),
          },
          {
            path: "assemblage",
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <AssemblageStudio />
              </Suspense>
            ),
          },
        ],
      },
      {
        path: "/search",
        element: <Navigate to="/dashboard/explorer" replace />,
      },
    ],
  },
  {
    path: "/signin",
    element: <Navigate to="/" replace />,
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export default App;
