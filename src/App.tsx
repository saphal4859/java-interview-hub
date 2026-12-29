import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { UnlockScreen } from './components/UnlockScreen';
import { RoadmapPage } from './pages/RoadmapPage';
import { StudyPage } from './pages/StudyPage';
import { RecallPage } from './pages/RecallPage';
import { MockPage } from './pages/MockPage';
import { ManagePage } from './pages/ManagePage';
import { useApp } from './store/AppContext';

export default function App() {
  const { authRequired, isAuthenticated, isPreviewMode, authChecked } = useApp();

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--muted)] text-xs">
        Checking workspace…
      </div>
    );
  }

  if (!isPreviewMode && authRequired && !isAuthenticated) {
    return <UnlockScreen />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<RoadmapPage />} />
        <Route path="/study" element={<StudyPage />} />
        <Route path="/study/:trackId" element={<StudyPage />} />
        <Route path="/study/:trackId/:itemId" element={<StudyPage />} />
        <Route path="/recall" element={<RecallPage />} />
        <Route path="/mock" element={<MockPage />} />
        <Route path="/manage" element={<ManagePage />} />
      </Routes>
    </Layout>
  );
}
