import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BundlesPage } from '@/pages/BundlesPage';
import { BundleDetailPage } from '@/pages/BundleDetailPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        <Routes>
          {/* Redirect root to bundles */}
          <Route path="/" element={<Navigate to="/bundles" replace />} />

          {/* Dashboard routes with layout */}
          <Route
            path="/bundles"
            element={
              <DashboardLayout>
                <BundlesPage />
              </DashboardLayout>
            }
          />
          <Route
            path="/bundles/:id"
            element={
              <DashboardLayout>
                <BundleDetailPage />
              </DashboardLayout>
            }
          />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  );
}

export default App;
