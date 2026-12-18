import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useStudio } from '../store/studioStore';
import { CrescentMoonDoodle, SaturnDoodle, SparkleDoodle } from './DoodleDecorations';

interface AdminLoginGateProps {
  onBackToStorefront: () => void;
}

export function AdminLoginGate({ onBackToStorefront }: AdminLoginGateProps) {
  const { data, loginAdmin } = useStudio();
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasMultipleAdmins = data.admins.length > 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginAdmin(pin, hasMultipleAdmins ? username : undefined);
    if (!res.ok) {
      setError(res.error || 'รหัสผ่านไม่ถูกต้อง');
    } else {
      setError(null);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center justify-center px-4 py-12">
      <div className="storybook-card relative w-full overflow-hidden rounded-[2rem] p-7 sm:p-8">
        <SaturnDoodle className="pointer-events-none absolute -right-5 -top-4 h-16 w-20 opacity-80" />
        <CrescentMoonDoodle className="pointer-events-none absolute -left-3 -top-3 h-11 w-11 opacity-80" />

        <div className="relative text-center">
          <div className="relative mx-auto h-20 w-20">
            <img
              src="./mascot-cover.jpg"
              alt="Daily Studio Admin"
              className="h-20 w-20 rounded-3xl border-2 border-purple-300 object-cover object-top shadow-lg shadow-purple-300/30"
            />
            <SparkleDoodle className="absolute -right-2 -top-2 h-6 w-6" />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
            <Lock className="h-3.5 w-3.5" />
            <span>เข้าสู่ระบบหลังบ้านสตูดิโอ</span>
          </div>
          <h1 className="font-display mt-2 text-2xl font-bold text-indigo-950">
            {data.profile.studioName}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            เฉพาะเจ้าของสตูดิโอและทีมงานแอดมินที่ได้รับอนุญาต
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {hasMultipleAdmins && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                ชื่อผู้ใช้แอดมิน (เว้นว่างได้หากรหัสไม่ซ้ำกัน)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError(null);
                }}
                placeholder="เช่น admin"
                className="w-full rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              รหัสผ่าน / PIN แอดมิน *
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-400" />
              <input
                type={showPin ? 'text' : 'password'}
                required
                autoFocus
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(null);
                }}
                placeholder="กรอกรหัสผ่าน (เริ่มต้น 1234)"
                className="w-full rounded-xl border border-purple-200 bg-white py-2.5 pl-10 pr-10 text-sm tracking-widest outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-600"
                title={showPin ? 'ซ่อนรหัส' : 'แสดงรหัส'}
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-3 text-sm font-semibold text-white shadow-md shadow-purple-500/25 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>ปลดล็อกเข้าหลังบ้าน</span>
          </button>
        </form>

        <div className="mt-5 rounded-xl bg-purple-50/80 p-3 text-center text-[11px] text-purple-800">
          รหัสเริ่มต้นคือ <strong className="font-mono">1234</strong> — สามารถเปลี่ยนรหัสและเพิ่มแอดมินทีมงานได้เองในเมนู{' '}
          <strong>จัดการแอดมิน</strong>
        </div>

        <button
          type="button"
          onClick={onBackToStorefront}
          className="mt-4 flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>กลับไปหน้าร้าน</span>
        </button>
      </div>
    </div>
  );
}
