import { Routes, Route, Navigate } from "react-router";

import HomePage from "./pages/HomePage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";

import AuthLayout from "./layouts/AuthLayout";
import AdminSignInPage from "./pages/AdminSignInPage";

import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ApprovalPendingPage from "./pages/ApprovalPendingPage";

import DashboardLayout from "./layouts/DashboardLayout";
import StudentDashboard from "./pages/student/StudentDashboard";

import { studentNavigation } from "./data/studentNavigation";
import InternshipListings from "./components/InternshipListings";

import MyApplications from "./pages/student/MyApplications";
import InternshipWorkspace from "./pages/student/InternshipWorkspace";
import MyProfile from "./pages/student/MyProfile";

import HelpCentre from "./pages/student/HelpCentre";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/terms" element={<h1>Terms of Service</h1>} />

      <Route path="/privacy" element={<h1>Privacy Policy</h1>} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<SignInPage />} />
        <Route path="/register" element={<SignUpPage />} />

        <Route path="/admin/login" element={<AdminSignInPage />} />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route path="/approval-pending" element={<ApprovalPendingPage />} />
      </Route>

      {/* Student portal development preview */}
      {import.meta.env.DEV && (
        <Route
          path="/student"
          element={<DashboardLayout items={studentNavigation} />}
        >
          <Route index element={<Navigate to="dashboard" replace />} />

          <Route path="dashboard" element={<StudentDashboard />} />

          <Route path="internships" element={<InternshipListings portal />} />

          <Route path="applications" element={<MyApplications />} />

          <Route path="workspace" element={<InternshipWorkspace />} />

          <Route path="profile" element={<MyProfile />} />

          <Route path="support" element={<HelpCentre />} />
        </Route>
      )}
    </Routes>
  );
}
