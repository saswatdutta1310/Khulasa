import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

const HomePage = lazy(() => import('./pages/public/HomePage'));
const StockPage = lazy(() => import('./pages/public/StockPage'));
const MedicineDetailPage = lazy(
  () => import('./pages/public/MedicineDetailPage'),
);
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const PoliciesPage = lazy(() => import('./pages/public/PoliciesPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const OwnerPage = lazy(() => import('./pages/owner/OwnerPage'));

function SampleDataRibbon() {
  const { t } = useTranslation('public');
  return (
    <div
      role="status"
      className="border-b border-border bg-secondary px-4 py-1.5 text-center text-xs font-medium text-secondary-foreground"
    >
      {t('sampleDataRibbon')}
    </div>
  );
}

function HomeRedirect() {
  return <Navigate to="/" replace />;
}

export function AppRoutes() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SampleDataRibbon />
      <main className="flex-1">
        <Suspense fallback={<div className="p-6 text-sm">Loading...</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/medicines" element={<StockPage />} />
            <Route path="/medicines/:id" element={<MedicineDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/policies" element={<PoliciesPage />} />
            <Route path="/owner" element={<OwnerPage />} />

            <Route path="/b/*" element={<HomeRedirect />} />
            <Route path="/console" element={<HomeRedirect />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
