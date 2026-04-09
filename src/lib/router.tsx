import { createBrowserRouter, Navigate } from "react-router-dom";

import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ClinicsPage } from "@/pages/ClinicsPage";
import { ClinicPage } from "@/pages/ClinicPage";
import { AlertsPage } from "@/pages/AlertsPage";
import { CertificatesPage } from "@/pages/CertificatesPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "clinics", element: <ClinicsPage /> },
      { path: "clinics/:id", element: <ClinicPage /> },
      { path: "alerts", element: <AlertsPage /> },
      { path: "certificates", element: <CertificatesPage /> },
      {
        path: "settings",
        element: (
          <ProtectedRoute requireAdmin>
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
