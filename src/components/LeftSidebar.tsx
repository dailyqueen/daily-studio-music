import {
  Baby,
  BookOpen,
  ClipboardCheck,
  Film,
  Heart,
  HelpCircle,
  Layers,
  Megaphone,
  MessageCircle,
  MessageSquareHeart,
  Moon,
  Radio,
  Search,
  Send,
  X,
} from 'lucide-react';
import { CATEGORY_META } from '../data/seed';
import { ContentCategory } from '../types';

interface LeftSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectCategory?: (cat: ContentCategory) => void;
}

const CAT_ICONS: Record<ContentCategory, React.ReactNode> = {
  love_family: <Heart className="h-4 w-4 text-rose-500" />,
  kids_learning: <Baby className="h-4 w-4 text-amber-500" />,
  lullaby: <Moon className="h-4 w-4 text-sky-500" />,
  story_song: <BookOpen className="h-4 w-4 text-emerald-500" />,
  brand_jingle: <Megaphone className="h-4 w-4 text-indigo-500" />,
};

const NAV_ITEMS = [
  { id: 'services', label: 'บริการ & ราคา', icon: Layers },
  { id: 'how-it-works', label: 'ขั้นตอนสั่งทำ (5 ขั้น)', icon: ClipboardCheck },
  { id: 'channels', label: 'ช่องผลงานของเรา', icon: Radio },
  { id: 'portfolio', label: 'ตัวอย่างเพลง & MV', icon: Film },
  { id: 'order-form', label: 'สั่งทำ & ชำระเงิน', icon: Send },
  { id: 'tracker', label: 'เช็กสถานะงาน', icon: Search },
  { id: 'faq-section', label: 'คำถามที่พบบ่อย & สิทธิ์', icon: HelpCircle },
  { id: 'contact', label: 'ช่องทางการติดต่อ', icon: MessageCircle },
  { id: 'feedback', label: 'ส่งความคิดเห็น', icon: MessageSquareHeart },
];

export function LeftSidebar({
  mobileOpen,
  onCloseMobile,
  onNavigateSection,
  onSelectCategory,
}: LeftSidebarProps) {
  const handleNav = (id: string) => {
    onNavigateSection(id);
    onCloseMobile();
  };

  const handleCat = (cat: ContentCategory) => {
    if (onSelectCategory) onSelectCategory(cat);
    onNavigateSection('portfolio');
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      {/* Main Menu */}
      <div>
        <div className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-purple-600">
          เมนูหลัก
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-purple-50 hover:text-violet-700"
              >
                <Icon className="h-4 w-4 shrink-0 text-purple-500" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* 5 Music Categories */}
      <div className="border-t border-purple-100 pt-4">
        <div className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-fuchsia-600">
          หมวดหมู่เพลง (5 หมวด)
        </div>
        <div className="space-y-1">
          {(Object.keys(CATEGORY_META) as ContentCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCat(cat)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-pink-50 hover:text-fuchsia-700"
            >
              {CAT_ICONS[cat]}
              <span className="truncate">{CATEGORY_META[cat].shortLabel}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-purple-200/70 bg-white/80 backdrop-blur-md lg:block">
        <div className="sticky top-[65px] h-[calc(100vh-65px)]">{content}</div>
      </aside>

      {/* Mobile / Tablet Slide-over Left Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-100 px-4 py-3">
              <span className="font-display text-sm font-bold text-indigo-950">
                เมนู &amp; หมวดหมู่เพลง
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{content}</div>
          </div>
        </div>
      )}
    </>
  );
}
