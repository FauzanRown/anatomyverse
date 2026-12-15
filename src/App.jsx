import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import ScrollManager from './components/layout/ScrollManager.jsx';
import { LoadingState } from './components/ui/States.jsx';
import HomePage from './pages/HomePage.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

// Halaman berat (Three.js / MindAR) dimuat secara lazy
const ExplorerPage = lazy(() => import('./pages/ExplorerPage.jsx'));
const OrganDetailPage = lazy(() => import('./pages/OrganDetailPage.jsx'));
const ArScannerPage = lazy(() => import('./pages/ArScannerPage.jsx'));
const ComparePage = lazy(() => import('./pages/ComparePage.jsx'));
const QuizPage = lazy(() => import('./pages/QuizPage.jsx'));
const GlossaryPage = lazy(() => import('./pages/GlossaryPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

export default function App() {
  return (
    <>
      <ScrollManager />
      <ErrorBoundary>
        <Suspense fallback={<LoadingState className="min-h-[60vh]" label="Memuat halaman…" />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="explore" element={<ExplorerPage />} />
              <Route path="organ/:organId" element={<OrganDetailPage />} />
              <Route path="ar" element={<ArScannerPage />} />
              <Route path="ar/:organId" element={<ArScannerPage />} />
              <Route path="compare" element={<ComparePage />} />
              <Route path="quiz" element={<QuizPage />} />
              <Route path="glossary" element={<GlossaryPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
