import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
// import HomeHero from "./components/Home/HomeHero";
import MyPortfolioPage from "./pages/MyPortfolioPage";
import HomePage from "./components/Home/HomeHero";
import FolioAIPage from "./pages/FolioAIPage";
import PreviewPage from "./pages/PreviewPage";

function App() {
  return (
    <Routes>
      {/* <Route path='/' element={<HomeHero />} /> */}
      < Route path='/' element={<LandingPage />} />
      <Route path='/home' element={<HomePage />} />
      <Route path='/ai' element={<FolioAIPage />} />
      <Route path='/login' element={<LoginPage />} />
      <Route path='/my-portfolio' element={<MyPortfolioPage />} />
      <Route path='/preview' element={<PreviewPage />} />
      <Route path='/register' element={<RegisterPage />} />
    </Routes>
  );
}

export default App;
