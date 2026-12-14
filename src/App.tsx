import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { EsportsProvider } from './context/EsportsContext';
import { ToastContainer } from './components/common/ToastContainer';
import { PublicLayout } from './components/layout/PublicLayout';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Public Android App Showcase & Download Website
import { HomePage } from './pages/public/HomePage';
import { DownloadAppPage } from './pages/public/DownloadAppPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactSupportPage } from './pages/public/ContactSupportPage';
import { RulesPage } from './pages/public/RulesPage';
import { PrivacyPolicyPage } from './pages/public/PrivacyPolicyPage';
import { TermsPage } from './pages/public/TermsPage';

const routerBase = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <EsportsProvider>
          <BrowserRouter basename={routerBase}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/download" element={<DownloadAppPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactSupportPage />} />
                <Route path="/rules" element={<RulesPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route
                  path="/terms-and-conditions"
                  element={<Navigate to="/terms" replace />}
                />
              </Route>

              {/* All non-showcase routes redirect cleanly to the Android App Showcase home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
          </BrowserRouter>
        </EsportsProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
