import { Route, Routes } from "react-router-dom";
import FolioAIPage from "../pages/FolioAIPage";
import GitHubCallbackPage from "../pages/GitHubCallbackPage";
import HelpSupportPage from "../pages/HelpSupportPage";
import HomePage from "../pages/HomePage";
import LandingPage from "../pages/LandingPage";
import LoginPage from "../pages/LoginPage";
import LogoutPage from "../pages/LogoutPage";
import MyPortfolioPage from "../pages/MyPortfolioPage";
import MyProjectsPage from "../pages/MyProjectsPage";
import NotFoundPage from "../pages/NotFoundPage";
import OnboardingPage from "../pages/OnboardingPage";
import PreviewPage from "../pages/PreviewPage";
import RegisterPage from "../pages/RegisterPage";
import SettingsPage from "../pages/SettingsPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/ai" element={<FolioAIPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/my-portfolio" element={<MyPortfolioPage />} />
      <Route path="/my-projects" element={<MyProjectsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/help" element={<HelpSupportPage />} />
      <Route path="/preview" element={<PreviewPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/auth/github/callback" element={<GitHubCallbackPage />} />
      <Route path="/logout" element={<LogoutPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
