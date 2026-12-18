import { useEffect, useState } from 'react';
import { StudioProvider, useStudio } from './store/studioStore';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { LeftSidebar } from './components/LeftSidebar';
import { StorefrontView } from './components/StorefrontView';
import { AdminDashboard } from './components/AdminDashboard';
import { FloatingMascot } from './components/FloatingMascot';
import { ThemeCustomizer } from './components/ThemeCustomizer';
import {
  CrescentMoonDoodle,
  GlobalDoodleBackdrop,
  SaturnDoodle,
} from './components/DoodleDecorations';
import { ContentCategory } from './types';

function StudioShell() {
  const [mode, setMode] = useState<'storefront' | 'admin'>('storefront');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [externalCategory, setExternalCategory] = useState<ContentCategory | null>(null);
  const { data } = useStudio();

  // If opened with a private client tracking link (?track=DS-2026-xxx), jump straight to tracker
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('track')) {
      setMode('storefront');
      setTimeout(() => {
        document.getElementById('tracker')?.scrollIntoView({ behavior: 'smooth' });
      }, 250);
    }
  }, []);

  const handleNavigateSection = (sectionId: string) => {
    setMode('storefront');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <GlobalDoodleBackdrop />

      <Navbar
        mode={mode}
        onModeChange={setMode}
        onToggleMobileMenu={() => setMobileMenuOpen((o) => !o)}
      />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        {mode === 'storefront' && (
          <LeftSidebar
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onNavigateSection={handleNavigateSection}
            onSelectCategory={(cat) => setExternalCategory(cat)}
          />
        )}

        <main className="min-w-0 flex-1">
          {mode === 'storefront' ? (
            <StorefrontView externalCategory={externalCategory} />
          ) : (
            <AdminDashboard onBackToStorefront={() => setMode('storefront')} />
          )}
        </main>
      </div>

      <footer className="border-t border-purple-200/70 bg-white/80 py-6 text-center text-xs text-slate-600 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4">
          <CrescentMoonDoodle className="h-5 w-5" />
          <strong className="font-display text-violet-900">
            {data.profile.studioName} (Music &amp; Kids Animation)
          </strong>
          <span>
            — รับทำเพลง &amp; วิดีโอเพลงด้วยเครื่องมือ AI ผสานทีมครีเอทีฟ • LINE:{' '}
            {data.profile.lineId}
          </span>
          <SaturnDoodle className="h-6 w-7" />
        </div>
      </footer>

      {/* FunTheme Studio Customizer + Chatbot Mascot */}
      <ThemeCustomizer />
      <FloatingMascot />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <StudioProvider>
        <StudioShell />
      </StudioProvider>
    </ThemeProvider>
  );
}
