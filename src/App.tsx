import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { UnlockScreen } from './components/UnlockScreen';
import { RoadmapPage } from './pages/RoadmapPage';
import { useApp } from './store/AppContext';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
      {title} loading…
    </div>
  );
}

export default function App() {
  const { authRequired, isAuthenticated, isPreviewMode } = useApp();

  if (!isPreviewMode && authRequired && !isAuthenticated) {
    return <UnlockScreen />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<RoadmapPage />} />
        <Route path="/study" element={<PlaceholderPage title="Study Studio" />} />
        <Route path="/study/:trackId" element={<PlaceholderPage title="Study Studio" />} />
        <Route path="/study/:trackId/:itemId" element={<PlaceholderPage title="Study Studio" />} />
        <Route path="/recall" element={<PlaceholderPage title="Active Recall" />} />
        <Route path="/mock" element={<PlaceholderPage title="Timed Mock" />} />
        <Route path="/manage" element={<PlaceholderPage title="Manage & Sync" />} />
      </Routes>
    </Layout>
  );
}
