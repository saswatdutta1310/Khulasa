import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

const HomePage = lazy(() => import('./pages/public/HomePage'));
const BranchPage = lazy(() => import('./pages/public/BranchPage'));
const StockPage = lazy(() => import('./pages/public/StockPage'));
const MedicineDetailPage = lazy(
  () => import('./pages/public/MedicineDetailPage'),
);
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const PoliciesPage = lazy(() => import('./pages/public/PoliciesPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const PosterPage = lazy(() => import('./pages/owner/PosterPage'));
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
            <Route path="/b/:slug" element={<BranchPage />} />
            <Route path="/b/:slug/stock" element={<StockPage />} />
            <Route
              path="/b/:slug/medicine/:id"
              element={<MedicineDetailPage />}
            />
            <Route path="/b/:slug/licence" element={<HomeRedirect />} />
            <Route path="/b/:slug/proof" element={<HomeRedirect />} />
            <Route path="/b/:slug/pharmacist" element={<HomeRedirect />} />
            <Route path="/b/:slug/updates" element={<HomeRedirect />} />
            <Route path="/b/:slug/about" element={<AboutPage />} />
            <Route path="/b/:slug/contact" element={<ContactPage />} />
            <Route path="/b/:slug/check" element={<HomeRedirect />} />
            <Route path="/b/:slug/poster" element={<PosterPage />} />
            <Route path="/b/:slug/inspection" element={<HomeRedirect />} />
            <Route path="/b/:slug/report" element={<HomeRedirect />} />

            <Route path="/policies" element={<PoliciesPage />} />
            <Route path="/owner" element={<OwnerPage />} />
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
