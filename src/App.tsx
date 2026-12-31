import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

const HomePage = lazy(() => import('./pages/public/HomePage'));
const BranchPage = lazy(() => import('./pages/public/BranchPage'));
const StockPage = lazy(() => import('./pages/public/StockPage'));
const ProofPage = lazy(() => import('./pages/public/ProofPage'));
const PoliciesPage = lazy(() => import('./pages/public/PoliciesPage'));
const CheckPage = lazy(() => import('./pages/public/CheckPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const UpdatesPage = lazy(() => import('./pages/owner/UpdatesPage'));
const PosterPage = lazy(() => import('./pages/owner/PosterPage'));
const InspectionPage = lazy(() => import('./pages/owner/InspectionPage'));
const ConsolePage = lazy(() => import('./pages/owner/ConsolePage'));

const ReportPage = lazy(() => import('./pages/adr/ReportPage'));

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

export function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col bg-background text-foreground">
        <SampleDataRibbon />
        <main className="flex-1">
          <Suspense fallback={<div className="p-6 text-sm">Loading...</div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/b/:slug" element={<BranchPage />} />
              <Route path="/b/:slug/stock" element={<StockPage />} />
              <Route path="/b/:slug/proof" element={<ProofPage />} />
              <Route path="/policies" element={<PoliciesPage />} />
              <Route path="/b/:slug/check" element={<CheckPage />} />

              <Route path="/b/:slug/updates" element={<UpdatesPage />} />
              <Route path="/b/:slug/poster" element={<PosterPage />} />
              <Route path="/b/:slug/inspection" element={<InspectionPage />} />
              <Route path="/console" element={<ConsolePage />} />

              <Route path="/b/:slug/report" element={<ReportPage />} />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
