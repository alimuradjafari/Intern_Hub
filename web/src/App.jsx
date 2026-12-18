import { Routes, Route, Navigate } from "react-router";

import AuthProvider, { Access } from "./auth/AuthProvider";

// Public pages

import HomePage from "./pages/HomePage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";

import AuthLayout from "./layouts/AuthLayout";

import AdminSignInPage from "./pages/AdminSignInPage";

import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ApprovalPendingPage from "./pages/ApprovalPendingPage";

// Student portal

import { studentNavigation } from "./data/studentNavigation";

import DashboardLayout from "./layouts/DashboardLayout";

import {
  StudentDashboard,
  ExploreInternships,
  MyApplications,
  InternshipWorkspace,
  MyProfile,
  HelpCentre,
} from "./pages/student/StudentPortal";

// Organisation portal

import {
  OrganisationLayout,
  Overview,
  Recruitment,
  Workspace,
  Profile,
  Support,
} from "./pages/organisation/Portal";

// Administration portal

import {
  AdminLayout,
  AdminOverview,
  Directory,
  Moderation,
  AdminSettings,
  AdminExtras,
} from "./pages/AdminPortal";

export default function App() {
  return (
    <Routes>
      {/* Public pages */}

      <Route path="/" element={<HomePage />} />

      <Route path="/terms" element={<h1>Terms of Service</h1>} />

      <Route path="/privacy" element={<h1>Privacy Policy</h1>} />

      {/* Registration and password recovery */}

      <Route element={<AuthLayout />}>
        <Route path="/register" element={<SignUpPage />} />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route path="/approval-pending" element={<ApprovalPendingPage />} />
      </Route>

      {/* Authentication provider */}

      <Route element={<AuthProvider />}>
        {/* Guest-only login pages */}

        <Route element={<Access />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<SignInPage />} />

            <Route path="/admin/login" element={<AdminSignInPage />} />
          </Route>
        </Route>

        {/* Student portal */}

        <Route element={<Access role="student" />}>
          <Route
            path="/student"
            element={<DashboardLayout items={studentNavigation} />}
          >
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<StudentDashboard />} />

            <Route path="internships" element={<ExploreInternships />} />

            <Route path="applications" element={<MyApplications />} />

            <Route path="workspace" element={<InternshipWorkspace />} />

            <Route path="profile" element={<MyProfile />} />

            <Route path="support" element={<HelpCentre />} />
          </Route>
        </Route>

        {/* Organisation portal */}

        <Route element={<Access role="organisation" />}>
          <Route path="/organisation" element={<OrganisationLayout />}>
            <Route index element={<Navigate to="overview" replace />} />

            <Route path="overview" element={<Overview />} />

            <Route path="internships" element={<Recruitment />} />

            <Route path="applicants" element={<Recruitment applicants />} />

            <Route path="workspace" element={<Workspace />} />

            <Route path="profile" element={<Profile />} />

            <Route path="support" element={<Support />} />
          </Route>
        </Route>

        {/* Administration portal */}

        <Route element={<Access role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="overview" replace />} />

            <Route path="overview" element={<AdminOverview />} />

            <Route path="approvals" element={<Directory />} />

            <Route path="users" element={<Directory accounts />} />

            <Route path="moderation" element={<Moderation />} />

            <Route path="settings" element={<AdminSettings />} />

            <Route
              path="profile"
              element={<Navigate to="../settings" replace />}
            />

            <Route path="internships" element={<AdminExtras />} />

            <Route path="support" element={<AdminExtras help />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
