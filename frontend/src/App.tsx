import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { LoaderCircle, Sparkles } from "lucide-react";
import ThemeToggle from "./components/common/ThemeMode";
import { ThemeModeProvider } from "./components/common/ThemeMode";
import AppRoutes from "./routes/AppRoutes";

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

function resetAllScrollPositions() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  document.querySelectorAll("*").forEach((el) => {
    if (el instanceof HTMLElement && el.scrollTop > 0) {
      el.scrollTop = 0;
    }
  });
}

function App() {
  const location = useLocation();
  const needsStandaloneToggle = !PAGES_WITH_HEADER_TOGGLE.has(
    location.pathname
  );

  useEffect(() => {
    resetAllScrollPositions();
    const rafId = window.requestAnimationFrame(() => {
      resetAllScrollPositions();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [location.pathname]);

  return (
    <ThemeModeProvider>
      <div key={location.pathname} className='page-transition-shell'>
        <div
          className='page-transition-loader'
          role='status'
          aria-live='polite'
        >
          <div className='page-transition-card'>
            <span className='page-transition-mark'>
              <Sparkles className='size-5' aria-hidden='true' />
            </span>
            <span className='font-semibold tracking-tight'>Loading Folio</span>
            <LoaderCircle
              className='page-transition-spinner size-5'
              aria-hidden='true'
            />
          </div>
          <span className='sr-only'>Loading page</span>
        </div>
        <AppRoutes />
        {needsStandaloneToggle && (
          <ThemeToggle className='fixed right-4 top-4 z-50 border-slate-200 bg-white text-folio-ink shadow-lg' />
        )}
      </div>
    </ThemeModeProvider>
  );
}

export default App;
