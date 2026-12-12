import { Routes, Route } from "react-router";

import HomePage from "./pages/HomePage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";

import AuthLayout from "./layouts/AuthLayout";
import AdminSignInPage from "./pages/AdminSignInPage";

import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ApprovalPendingPage from "./pages/ApprovalPendingPage";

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
    </Routes>
  );
}
