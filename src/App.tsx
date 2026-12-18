import { useLayoutEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { NewGamePage, SetupPage } from './pages/NewGamePage';
import { PlayPage } from './pages/PlayPage';
import { SettingsPage } from './pages/SettingsPage';
import { StoreProvider } from './store';

// Batch the unicode-range swaps on page entry, never on streaming updates.
function PageFonts() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    if (!document.fonts) return;
    const root = document.documentElement;
    // Let layout request just the ranges used by the newly mounted page.
    void root.offsetHeight;
    if (document.fonts.status === 'loaded') return;

    root.dataset.fonts = 'pending';
    const timer = window.setTimeout(() => { root.dataset.fonts = 'fallback'; }, 350);
    let active = true;
    function finish() {
      clearTimeout(timer);
      delete root.dataset.fonts;
    }
    document.fonts.ready.then(() => { if (active) finish(); });
    return () => {
      active = false;
      finish();
    };
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <PageFonts />
        <div className="app-shell">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/new" element={<NewGamePage />} />
            <Route path="/setup" element={<SetupPage />} />
            <Route path="/play" element={<PlayPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </StoreProvider>
  );
}
