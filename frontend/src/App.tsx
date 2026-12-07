import { Routes, Route, useLocation } from "react-router-dom";
import { LoaderCircle, Sparkles } from "lucide-react";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import OnboardingPage from "./pages/OnboardingPage";
import MyPortfolioPage from "./pages/MyPortfolioPage";
import HomePage from "./components/Home/HomeHero";
import FolioAIPage from "./pages/FolioAIPage";
import PreviewPage from "./pages/PreviewPage";
import NotFoundPage from "./pages/NotFoundPage";
import GitHubCallbackPage from "./pages/GitHubCallbackPage";
import LogoutPage from "./pages/LogoutPage";
import MyProjectsPage from "./pages/MyProjectsPage";
import SettingsPage from "./pages/SettingsPage";
import HelpSupportPage from "./pages/HelpSupportPage";
import ThemeToggle from "./components/common/ThemeMode";
import { ThemeModeProvider } from "./components/common/ThemeMode";

const PAGES_WITH_HEADER_TOGGLE = new Set([
  "/",
  "/home",
  "/ai",
  "/my-portfolio",
  "/my-projects",
  "/settings",
  "/help",
  "/preview",
  "/onboarding",
]);

function App() {
  const location = useLocation();
  const needsStandaloneToggle = !PAGES_WITH_HEADER_TOGGLE.has(location.pathname);

  return (
    <ThemeModeProvider>
      <div key={location.pathname} className="page-transition-shell">
        <div className="page-transition-loader" role="status" aria-live="polite">
          <div className="page-transition-card">
            <span className="page-transition-mark">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="font-semibold tracking-tight">Loading Folio</span>
            <LoaderCircle className="page-transition-spinner size-5" aria-hidden="true" />
          </div>
          <span className="sr-only">Loading page</span>
        </div>
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path='/home' element={<HomePage />} />
          <Route path='/ai' element={<FolioAIPage />} />
          <Route path='/login' element={<LoginPage />} />
          <Route path='/my-portfolio' element={<MyPortfolioPage />} />
          <Route path='/my-projects' element={<MyProjectsPage />} />
          <Route path='/settings' element={<SettingsPage />} />
          <Route path='/help' element={<HelpSupportPage />} />
          <Route path='/preview' element={<PreviewPage />} />
          <Route path='/register' element={<RegisterPage />} />
          <Route path='/onboarding' element={<OnboardingPage />} />
          <Route path="/auth/github/callback" element={<GitHubCallbackPage />} />
          <Route path="/logout" element={<LogoutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        {needsStandaloneToggle && (
          <ThemeToggle className="fixed right-4 top-4 z-50 border-slate-200 bg-white text-folio-ink shadow-lg" />
        )}
      </div>
    </ThemeModeProvider>
  );
}

export default App;
