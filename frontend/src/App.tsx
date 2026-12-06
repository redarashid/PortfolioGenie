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

function App() {
  const location = useLocation();

  return (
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
    </div>
  );
}

export default App;
