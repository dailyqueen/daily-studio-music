import { LayoutDashboard, Lock, LogOut, Menu, Store, ZoomIn, ZoomOut } from 'lucide-react';
import { useStudio } from '../store/studioStore';
import { useTheme } from '../context/ThemeContext';
import { CrescentMoonDoodle, SaturnDoodle } from './DoodleDecorations';

interface NavbarProps {
  mode: 'storefront' | 'admin';
  onModeChange: (mode: 'storefront' | 'admin') => void;
  onToggleMobileMenu?: () => void;
}

export function Navbar({ mode, onModeChange, onToggleMobileMenu }: NavbarProps) {
  const { data, currentAdmin, logoutAdmin } = useStudio();
  const { settings, updateThemeSettings } = useTheme();
  const attentionCount = data.orders.filter(
    (o) => o.status === 'new' || o.paymentStatus === 'pending_verification'
  ).length;

  const zoom = settings.zoomPercent || 100;
  const stepZoom = (delta: number) => {
    const next = Math.min(130, Math.max(80, zoom + delta));
    updateThemeSettings({ zoomPercent: next });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-purple-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        {/* Left: Mobile Sidebar Toggle + Brand */}
        <div className="flex min-w-0 items-center gap-2.5">
          {mode === 'storefront' && onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label="เปิดแถบหมวดหมู่"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-200 bg-purple-50/70 text-purple-700 hover:bg-purple-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onModeChange('storefront')}
            className="group flex min-w-0 items-center gap-2.5 text-left"
          >
            <div className="relative h-10 w-10 shrink-0 sm:h-11 sm:w-11">
              <img
                src="./mascot-cover.jpg"
                alt="Daily Studio Mascot"
                className="h-full w-full rounded-2xl border-2 border-purple-300 object-cover object-top shadow-md shadow-purple-300/40 transition-transform group-hover:scale-105"
              />
              <CrescentMoonDoodle className="absolute -right-2 -top-2 h-5 w-5 drop-shadow-xs" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-display text-base font-bold leading-tight text-indigo-950 sm:text-lg">
                  {data.profile.studioName}
                </span>
                <SaturnDoodle className="hidden h-5 w-6 shrink-0 sm:block" />
              </div>
              <div className="hidden truncate text-xs font-medium text-purple-600 sm:block">
                Music &amp; Kids Animation
              </div>
            </div>
          </button>
        </div>

        {/* Right: Zoom In/Out Controls + Mode Switcher */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Zoom Controls (ย่อ-ขยายหน้าจอ & ตัวหนังสือได้ทุกอุปกรณ์) */}
          <div
            className="hidden items-center rounded-xl border border-purple-200/80 bg-white px-1 py-0.5 sm:flex"
            title="ย่อ-ขยายขนาดหน้าจอและตัวหนังสือ"
          >
            <button
              type="button"
              onClick={() => stepZoom(-10)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-purple-50 hover:text-purple-700"
              aria-label="ย่อขนาดตัวหนังสือ"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => updateThemeSettings({ zoomPercent: 100 })}
              className="px-1.5 font-mono text-xs font-bold text-indigo-950 hover:text-purple-600"
              title="รีเซ็ตเป็น 100%"
            >
              {zoom}%
            </button>
            <button
              type="button"
              onClick={() => stepZoom(10)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-purple-50 hover:text-purple-700"
              aria-label="ขยายขนาดตัวหนังสือ"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center rounded-2xl border border-purple-200/80 bg-purple-50/70 p-1">
            <button
              type="button"
              onClick={() => onModeChange('storefront')}
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                mode === 'storefront'
                  ? 'bg-white text-indigo-950 shadow-sm'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <Store className="h-4 w-4 text-purple-600" />
              <span>หน้าร้าน</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange('admin')}
              className={`relative flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                mode === 'admin'
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              {currentAdmin ? (
                <LayoutDashboard className="h-4 w-4" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>หลังบ้าน</span>
              {currentAdmin && attentionCount > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white">
                  {attentionCount}
                </span>
              )}
            </button>
          </div>

          {currentAdmin && mode === 'admin' && (
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                onModeChange('storefront');
              }}
              title="ออกจากระบบหลังบ้าน"
              className="inline-flex items-center gap-1 rounded-xl border border-purple-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">ล็อกออก</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
