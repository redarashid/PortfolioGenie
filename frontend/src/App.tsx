import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MyPortfolioPage from "./pages/MyPortfolioPage";
import HomePage from "./components/Home/HomeHero";
import FolioAIPage from "./pages/FolioAIPage";
import PreviewPage from "./pages/PreviewPage";
import NotFoundPage from "./pages/NotFoundPage";
import GitHubCallbackPage from "./pages/GitHubCallbackPage";
import LogoutPage from "./pages/LogoutPage";
import MyProjectsPage from "./pages/MyProjectsPage";
import SettingsPage from "./pages/SettingsPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path='/home' element={<HomePage />} />
      <Route path='/ai' element={<FolioAIPage />} />
      <Route path='/login' element={<LoginPage />} />
      <Route path='/my-portfolio' element={<MyPortfolioPage />} />
      <Route path='/my-projects' element={<MyProjectsPage />} />
      <Route path='/settings' element={<SettingsPage />} />
      <Route path='/preview' element={<PreviewPage />} />
      <Route path='/register' element={<RegisterPage />} />
      <Route path="/auth/github/callback" element={<GitHubCallbackPage />} />
      <Route path="/logout" element={<LogoutPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
