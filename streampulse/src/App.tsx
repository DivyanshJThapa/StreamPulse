import { useState } from 'react';
import { Header, type Page } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { Moments } from './pages/Moments';
import { Settings } from './pages/Settings';
import { useStreamPulse } from './hooks/useStreamPulse';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const sp = useStreamPulse();

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        page={page}
        setPage={setPage}
        connectionStatus={sp.connectionStatus}
        isLiveSession={sp.isLiveSession}
        elapsedLabel={sp.elapsedLabel}
      />

      <ErrorBoundary>
        {page === 'dashboard' && <Dashboard sp={sp} />}
        {page === 'moments' && <Moments sp={sp} />}
        {page === 'settings' && <Settings sp={sp} />}
      </ErrorBoundary>

      {/* Mobile bottom safe-area spacer for iOS PWA */}
      <div className="h-[env(safe-area-inset-bottom)] sm:hidden" />
    </div>
  );
}
