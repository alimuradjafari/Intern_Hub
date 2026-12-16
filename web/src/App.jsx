import {
  Routes,
  Route,
  Navigate,
} from "react-router";

import HomePage from "./pages/HomePage";

import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import AdminSignInPage from "./pages/AdminSignInPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ApprovalPendingPage from "./pages/ApprovalPendingPage";

import AuthLayout from "./layouts/AuthLayout";

import DashboardLayout from "./layouts/DashboardLayout";

import {
  studentNavigation,
} from "./data/studentNavigation";

import StudentDashboard from "./pages/student/StudentDashboard";
import InternshipListings from "./components/InternshipListings";
import MyApplications from "./pages/student/MyApplications";
import InternshipWorkspace from "./pages/student/InternshipWorkspace";
import MyProfile from "./pages/student/MyProfile";
import HelpCentre from "./pages/student/HelpCentre";

import {
  OrganisationLayout,
  Overview,
  Recruitment,
  Workspace,
  Profile,
  Support,
} from "./pages/organisation/Portal";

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
      {/* PUBLIC PAGES */}

      <Route
        path="/"
        element={<HomePage />}
      />

      <Route
        path="/terms"
        element={<h1>Terms of Service</h1>}
      />

      <Route
        path="/privacy"
        element={<h1>Privacy Policy</h1>}
      />

      {/* AUTHENTICATION */}

      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={<SignInPage />}
        />

        <Route
          path="/register"
          element={<SignUpPage />}
        />

        <Route
          path="/admin/login"
          element={<AdminSignInPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />

        <Route
          path="/approval-pending"
          element={<ApprovalPendingPage />}
        />
      </Route>

      {/* STUDENT PORTAL */}

      {import.meta.env.DEV && (
        <Route
          path="/student"
          element={
            <DashboardLayout
              items={studentNavigation}
            />
          }
        >
          <Route
            index
            element={
              <Navigate
                to="dashboard"
                replace
              />
            }
          />

          <Route
            path="dashboard"
            element={<StudentDashboard />}
          />

          <Route
            path="internships"
            element={
              <InternshipListings portal />
            }
          />

          <Route
            path="applications"
            element={<MyApplications />}
          />

          <Route
            path="workspace"
            element={<InternshipWorkspace />}
          />

          <Route
            path="profile"
            element={<MyProfile />}
          />

          <Route
            path="support"
            element={<HelpCentre />}
          />
        </Route>
      )}

      {/* ORGANISATION PORTAL */}

      {import.meta.env.DEV && (
        <Route
          path="/organisation"
          element={<OrganisationLayout />}
        >
          <Route
            index
            element={
              <Navigate
                to="overview"
                replace
              />
            }
          />

          <Route
            path="overview"
            element={<Overview />}
          />

          <Route
            path="internships"
            element={<Recruitment />}
          />

          <Route
            path="applicants"
            element={<Recruitment applicants />}
          />

          <Route
            path="workspace"
            element={<Workspace />}
          />

          <Route
            path="profile"
            element={<Profile />}
          />

          <Route
            path="support"
            element={<Support />}
          />
        </Route>
      )}

      {/* ADMINISTRATION PORTAL */}

      {import.meta.env.DEV && (
        <Route
          path="/admin"
          element={<AdminLayout />}
        >
          <Route
            index
            element={
              <Navigate
                to="overview"
                replace
              />
            }
          />

          <Route
            path="overview"
            element={<AdminOverview />}
          />

          <Route
            path="approvals"
            element={<Directory />}
          />

          <Route
            path="users"
            element={<Directory accounts />}
          />

          <Route
            path="moderation"
            element={<Moderation />}
          />

          <Route
            path="settings"
            element={<AdminSettings />}
          />

          <Route
            path="profile"
            element={
              <Navigate
                to="../settings"
                replace
              />
            }
          />

          <Route
            path="internships"
            element={<AdminExtras />}
          />

          <Route
            path="support"
            element={<AdminExtras help />}
          />
        </Route>
      )}
    </Routes>
  );
}