import { useEffect } from 'react';
import Header from './components/Header.jsx';
import ViewportPanel from './components/ViewportPanel.jsx';
import RenderPanel from './components/RenderPanel.jsx';
import Sidebar from './components/Sidebar.jsx';
import FloatingTerminal from './components/FloatingTerminal.jsx';
import Toasts from './components/Toasts.jsx';
import PromoModal from './components/modals/PromoModal.jsx';
import LicenseModal from './components/modals/LicenseModal.jsx';
import GuidesModal from './components/modals/GuidesModal.jsx';
import PromptAiModal from './components/modals/PromptAiModal.jsx';
import BulkZipModal from './components/modals/BulkZipModal.jsx';
import { StudioProvider, useStudio } from './store.jsx';
import { DEMO_SCENES } from './lib/data.js';

function ModalHost() {
  const { modal, closeModal } = useStudio();
  if (!modal) return null;

  switch (modal.type) {
    case 'promo':
      return <PromoModal />;
    case 'license':
      return <LicenseModal tab={modal.tab} />;
    case 'guides':
      return <GuidesModal />;
    case 'prompt':
      return <PromptAiModal />;
    case 'bulk':
      return <BulkZipModal />;
    default:
      return (
        <button type="button" onClick={closeModal} className="hidden">
          close
        </button>
      );
  }
}

function Studio() {
  const { openModal, setCode, promoSeen, activateLicense, premium } = useStudio();

  // First visit: show the promo modal (same behaviour as the live studio).
  useEffect(() => {
    if (promoSeen) return;
    const t = setTimeout(() => openModal({ type: 'promo' }), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Optional demo scene loader: ?demo=1 or ?demo=hud|bars|particles|type|alpha
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const demo = params.get('demo');
    if (!demo) return;
    const scene =
      DEMO_SCENES.find((s) => s.id === demo) || DEMO_SCENES[Math.floor(Math.random() * DEMO_SCENES.length)];
    setCode(scene.code);
    localStorage.setItem('motion-studio-clone:demo', scene.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Optional: ?premium=1 unlocks the local demo licence (this clone only).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('premium') !== '1' || premium) return;
    activateLicense('MS-PRO-DEMO-2026');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex h-screen bg-paper text-ink font-sans overflow-hidden">
      <main className="flex-1 flex flex-col overflow-hidden relative min-w-0">
        <Header />
        <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto overflow-x-hidden lg:overflow-hidden min-h-0">
          <div className="w-full flex flex-col lg:flex-1 lg:min-w-0 lg:min-h-0">
            <ViewportPanel />
            <RenderPanel />
          </div>
          <Sidebar />
        </div>
      </main>

      <FloatingTerminal />
      <Toasts />
      <ModalHost />
    </div>
  );
}

export default function App() {
  return (
    <StudioProvider>
      <Studio />
    </StudioProvider>
  );
}
