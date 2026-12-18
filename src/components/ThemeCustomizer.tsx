import { useState } from 'react';
import { Moon, Palette, SlidersHorizontal, Sun, Type, X } from 'lucide-react';
import {
  MascotId,
  MascotSize,
  PageScale,
  STUDIO_THEMES,
  useTheme,
} from '../context/ThemeContext';

export function ThemeCustomizer() {
  const { settings, updateThemeSettings } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-4 left-4 z-40 sm:bottom-6 sm:left-6">
      {open && (
        <div className="mb-3 w-[310px] max-w-[calc(100vw-2rem)] rounded-3xl border border-purple-200 bg-white/95 p-4 text-slate-800 shadow-2xl backdrop-blur-md sm:w-[340px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-purple-600" />
              <span className="font-display text-sm font-bold text-indigo-950">
                ปรับแต่งธีม FunTheme Studio
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3.5 text-xs">
            {/* 6 Themes */}
            <div>
              <div className="mb-1.5 font-bold text-slate-700">โทนสีเว็บ (6 ธีมสดใส)</div>
              <div className="grid grid-cols-3 gap-1.5">
                {STUDIO_THEMES.map((t) => {
                  const active = settings.themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateThemeSettings({ themeId: t.id })}
                      className={`flex items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-purple-300'
                      }`}
                    >
                      <span
                        className={`h-3.5 w-3.5 shrink-0 rounded-full bg-gradient-to-br ${t.swatch}`}
                      />
                      <span className="truncate text-[11px] font-semibold">{t.labelTh}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Light / Dark Mode + Page Scale */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="mb-1 font-bold text-slate-700">โหมดหน้าจอ</div>
                <button
                  type="button"
                  onClick={() => updateThemeSettings({ darkMode: !settings.darkMode })}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-800 hover:bg-purple-50"
                >
                  {settings.darkMode ? (
                    <>
                      <Moon className="h-3.5 w-3.5 text-indigo-600" />
                      <span>โหมดมืด</span>
                    </>
                  ) : (
                    <>
                      <Sun className="h-3.5 w-3.5 text-amber-500" />
                      <span>โหมดสว่าง</span>
                    </>
                  )}
                </button>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between font-bold text-slate-700">
                  <span>ย่อ-ขยายหน้าจอ</span>
                  <span className="font-mono text-[11px] text-purple-700">
                    {settings.zoomPercent || 100}%
                  </span>
                </div>
                <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateThemeSettings({
                        zoomPercent: Math.max(80, (settings.zoomPercent || 100) - 10),
                      })
                    }
                    className="rounded-lg py-1.5 text-xs font-bold text-slate-700 hover:bg-white"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() => updateThemeSettings({ zoomPercent: 100, pageScale: 'normal' })}
                    className="rounded-lg bg-white py-1.5 text-[11px] font-bold text-slate-900 shadow-xs"
                  >
                    100%
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateThemeSettings({
                        zoomPercent: Math.min(130, (settings.zoomPercent || 100) + 10),
                      })
                    }
                    className="rounded-lg py-1.5 text-xs font-bold text-slate-700 hover:bg-white"
                  >
                    A+
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Animated Mascots + Size */}
            <div>
              <div className="mb-1.5 font-bold text-slate-700">ตัวการ์ตูนป๊อปอัป (กดทักทายได้!)</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'cloud_cat', label: 'แมวก้อนเมฆ' },
                    { id: 'moon_rabbit', label: 'กระต่ายจันทร์' },
                    { id: 'lantern_snail', label: 'หอยทากโคม' },
                  ] as { id: MascotId; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateThemeSettings({ mascotId: m.id })}
                    className={`rounded-xl border px-2 py-1.5 text-[11px] font-semibold ${
                      settings.mascotId === m.id
                        ? 'border-purple-600 bg-purple-50 text-purple-800'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="mt-1.5 flex items-center gap-1">
                <span className="text-[11px] text-slate-500">ขนาด:</span>
                {(['S', 'M', 'L', 'hidden'] as MascotSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updateThemeSettings({ mascotSize: sz })}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      settings.mascotSize === sz
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {sz === 'hidden' ? 'ซ่อน' : sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Hero Headline Editor */}
            <div>
              <label className="mb-1 flex items-center gap-1 font-bold text-slate-700">
                <Type className="h-3.5 w-3.5 text-purple-600" />
                <span>แก้ไขหัวข้อหน้าเว็บสดๆ</span>
              </label>
              <input
                type="text"
                value={settings.customHeroTitle}
                onChange={(e) => updateThemeSettings({ customHeroTitle: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/95 px-4 py-2.5 text-xs font-bold text-indigo-950 shadow-lg shadow-purple-400/20 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-purple-400"
      >
        <SlidersHorizontal className="h-4 w-4 text-purple-600" />
        <span>ปรับธีม &amp; การ์ตูน</span>
      </button>
    </div>
  );
}
