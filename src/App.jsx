import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';

import HomePage from './pages/HomePage';
import BuilderPage from './pages/BuilderPage';
import PublicResumePage from './pages/PublicResumePage';
import AuthPage from './pages/AuthPage';

import { useUIStore } from './store/useUIStore';
import { useResumeStore } from './store/useResumeStore';
import { useAuthStore } from './store/useAuthStore';

// Guard — redirect to builder with correct resumeId from URL
function BuilderRoute() {
  const { id } = useParams();
  const { setActiveResume, resumes } = useResumeStore();

  useEffect(() => {
    if (id) {
      const exists = resumes.find(r => r.id === id);
      if (exists) {
        setActiveResume(id);
      }
    }
  }, [id, resumes, setActiveResume]);

  return <BuilderPage />;
}

function AppContent() {
  const { initDarkMode, resumes: _resumes } = { ...useUIStore(), ...useResumeStore() };
  const { checkAuth } = useAuthStore();

  // Init dark mode and validate stored JWT on mount
  useEffect(() => {
    useUIStore.getState().initDarkMode();
    checkAuth();
  }, [checkAuth]);

  return (
    <>
      <Routes>
        <Route path="/"                  element={<HomePage />} />
        <Route path="/builder/:id"       element={<BuilderRoute />} />
        <Route path="/preview/:shareId"  element={<PublicResumePage />} />
        <Route path="/auth"              element={<AuthPage />} />
        <Route path="*"                  element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        gutter={8}
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '13px',
            fontWeight: '500',
            background: 'var(--color-bg-elevated)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          },
          success: {
            iconTheme: { primary: '#22c55e', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
