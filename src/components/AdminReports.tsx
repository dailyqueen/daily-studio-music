import { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  PackageCheck,
  PackageOpen,
  PieChart,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { StudioOrder, ContentCategory, JobType } from '../types';
import {
  CATEGORY_META,
  JOB_TYPE_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from '../data/seed';

type PeriodMode = 'daily' | 'weekly' | 'monthly' | 'yearly';

interface AdminReportsProps {
  orders: StudioOrder[];
  onSelectOrder: (orderId: string) => void;
}

const CATEGORY_COLORS: Record<
  ContentCategory,
  {
    hex: string;
    hexLight: string;
    barGradient: string;
    cardBg: string;
    textClass: string;
  }
> = {
  love_family: {
    hex: '#F43F5E',
    hexLight: '#FDA4AF',
    barGradient: 'from-rose-500 via-pink-500 to-fuchsia-400',
    cardBg: 'bg-rose-50 border-rose-200',
    textClass: 'text-rose-600',
  },
  kids_learning: {
    hex: '#F59E0B',
    hexLight: '#FCD34D',
    barGradient: 'from-amber-400 via-orange-400 to-amber-500',
    cardBg: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-700',
  },
  lullaby: {
    hex: '#0EA5E9',
    hexLight: '#7DD3FC',
    barGradient: 'from-sky-400 via-cyan-400 to-blue-500',
    cardBg: 'bg-sky-50 border-sky-200',
    textClass: 'text-sky-600',
  },
  story_song: {
    hex: '#10B981',
    hexLight: '#6EE7B7',
    barGradient: 'from-emerald-400 via-teal-400 to-emerald-500',
    cardBg: 'bg-emerald-50 border-emerald-200',
    textClass: 'text-emerald-600',
  },
  brand_jingle: {
    hex: '#8B5CF6',
    hexLight: '#C4B5FD',
    barGradient: 'from-violet-500 via-purple-500 to-indigo-500',
    cardBg: 'bg-violet-50 border-violet-200',
    textClass: 'text-violet-700',
  },
};

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getWeekBounds(dateStr: string): { start: string; end: string } {
  const d = new Date(dateStr + 'T00:00:00');
  const day = d.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(d);
  mon.setDate(d.getDate() + diffToMon);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return {
    start: mon.toISOString().slice(0, 10),
    end: sun.toISOString().slice(0, 10),
  };
}

function getConfirmedAmount(order: StudioOrder): number {
  if (order.paymentStatus === 'paid') return order.paidAmount ?? order.budget;
  return 0;
}

export function AdminReports({ orders, onSelectOrder }: AdminReportsProps) {
  const today = getTodayIso();
  const [periodMode, setPeriodMode] = useState<PeriodMode>('monthly');
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [selectedMonth, setSelectedMonth] = useState<string>(today.slice(0, 7));
  const [selectedYear, setSelectedYear] = useState<string>(today.slice(0, 4));

  const weekBounds = useMemo(() => getWeekBounds(selectedDate), [selectedDate]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const dateStr = order.createdAt || '';
      if (periodMode === 'daily') return dateStr === selectedDate;
      if (periodMode === 'weekly') return dateStr >= weekBounds.start && dateStr <= weekBounds.end;
      if (periodMode === 'monthly') return dateStr.startsWith(selectedMonth);
      return dateStr.startsWith(selectedYear);
    });
  }, [orders, periodMode, selectedDate, weekBounds, selectedMonth, selectedYear]);

  const summary = useMemo(() => {
    const confirmedOrders = filteredOrders.filter((o) => o.paymentStatus === 'paid');
    const unconfirmedOrders = filteredOrders.filter(
      (o) => o.paymentStatus === 'unpaid' || o.paymentStatus === 'pending_verification'
    );
    const pendingSlipCount = unconfirmedOrders.filter(
      (o) => o.paymentStatus === 'pending_verification'
    ).length;

    const deliveredOrders = filteredOrders.filter((o) => o.status === 'completed');
    const undeliveredOrders = filteredOrders.filter((o) => o.status !== 'completed');

    const totalBudget = filteredOrders.reduce((s, o) => s + o.budget, 0);
    const confirmedAmount = confirmedOrders.reduce((s, o) => s + getConfirmedAmount(o), 0);
    const unconfirmedAmount = unconfirmedOrders.reduce((s, o) => s + o.budget, 0);
    const deliveredAmount = deliveredOrders.reduce((s, o) => s + o.budget, 0);
    const undeliveredAmount = undeliveredOrders.reduce((s, o) => s + o.budget, 0);

    return {
      totalCount: filteredOrders.length,
      totalBudget,
      confirmedCount: confirmedOrders.length,
      confirmedAmount,
      unconfirmedCount: unconfirmedOrders.length,
      unconfirmedAmount,
      pendingSlipCount,
      deliveredCount: deliveredOrders.length,
      deliveredAmount,
      undeliveredCount: undeliveredOrders.length,
      undeliveredAmount,
    };
  }, [filteredOrders]);

  // Category breakdown for vertical bar chart & donut chart
  const categoryBreakdown = useMemo(() => {
    const cats = Object.keys(CATEGORY_META) as ContentCategory[];
    const rows = cats.map((cat) => {
      const list = filteredOrders.filter((o) => o.category === cat);
      const total = list.reduce((s, o) => s + o.budget, 0);
      const confirmed = list.reduce((s, o) => s + getConfirmedAmount(o), 0);
      return { cat, count: list.length, total, confirmed };
    });
    const maxTotal = Math.max(1, ...rows.map((r) => r.total));
    const sumTotal = rows.reduce((s, r) => s + r.total, 0);
    return rows.map((r) => ({
      ...r,
      heightPct: r.total > 0 ? Math.max(12, Math.round((r.total / maxTotal) * 100)) : 0,
      sharePct: sumTotal > 0 ? Math.round((r.total / sumTotal) * 100) : 0,
    }));
  }, [filteredOrders]);

  // SVG Donut chart segments
  const donutSegments = useMemo(() => {
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    const sumTotal = categoryBreakdown.reduce((s, r) => s + r.total, 0);
    let offset = 0;

    return categoryBreakdown
      .filter((r) => r.total > 0)
      .map((row) => {
        const fraction = sumTotal > 0 ? row.total / sumTotal : 0;
        const dash = fraction * circumference;
        const seg = {
          cat: row.cat,
          color: CATEGORY_COLORS[row.cat].hex,
          dashArray: `${dash} ${circumference - dash}`,
          dashOffset: -offset,
        };
        offset += dash;
        return seg;
      });
  }, [categoryBreakdown]);

  // Job type breakdown
  const jobTypeBreakdown = useMemo(() => {
    const types: JobType[] = ['music_only', 'music_and_video', 'video_only'];
    const rows = types.map((jt) => {
      const list = filteredOrders.filter((o) => o.jobType === jt);
      const total = list.reduce((s, o) => s + o.budget, 0);
      return { jt, count: list.length, total };
    });
    const maxTotal = Math.max(1, ...rows.map((r) => r.total));
    const sumTotal = rows.reduce((s, r) => s + r.total, 0);
    return rows.map((r) => ({
      ...r,
      pct: Math.round((r.total / maxTotal) * 100),
      sharePct: sumTotal > 0 ? Math.round((r.total / sumTotal) * 100) : 0,
    }));
  }, [filteredOrders]);

  const periodLabel = useMemo(() => {
    if (periodMode === 'daily') return `รายวัน: ${selectedDate}`;
    if (periodMode === 'weekly') return `รายสัปดาห์: ${weekBounds.start} ถึง ${weekBounds.end}`;
    if (periodMode === 'monthly') return `รายเดือน: ${selectedMonth}`;
    return `รายปี: ${selectedYear}`;
  }, [periodMode, selectedDate, weekBounds, selectedMonth, selectedYear]);

  const availableYears = useMemo(() => {
    const minYear = 2026; // เริ่มต้น พ.ศ. 2569 เป็นต้นไป
    const currentYr = Math.max(minYear, new Date().getFullYear());
    const yrs = new Set<string>([String(minYear), String(currentYr), String(currentYr + 1)]);
    orders.forEach((o) => {
      if (o.createdAt && o.createdAt.length >= 4) {
        const y = Number(o.createdAt.slice(0, 4));
        if (y >= minYear) yrs.add(String(y));
      }
    });
    return Array.from(yrs).sort().reverse();
  }, [orders]);

  const handleExportCsv = () => {
    const header = [
      'รหัสงาน',
      'วันที่สร้าง',
      'ชื่องาน',
      'ลูกค้า',
      'ประเภทงาน',
      'หมวดหมู่',
      'สถานะงาน',
      'สถานะการชำระ',
      'ยอดตามเรต(บาท)',
      'ยอดยืนยันแล้ว(บาท)',
    ];
    const rows = filteredOrders.map((o) => [
      o.id,
      o.createdAt,
      `"${o.title.replace(/"/g, '""')}"`,
      `"${o.clientName.replace(/"/g, '""')}"`,
      JOB_TYPE_META[o.jobType].shortLabel,
      CATEGORY_META[o.category].shortLabel,
      ORDER_STATUS_META[o.status].label,
      PAYMENT_STATUS_META[o.paymentStatus].label,
      o.budget,
      getConfirmedAmount(o),
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-studio-report-${periodMode}-${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const confirmedRatio =
    summary.totalBudget > 0
      ? Math.round((summary.confirmedAmount / summary.totalBudget) * 100)
      : 0;
  const deliveredRatio =
    summary.totalCount > 0
      ? Math.round((summary.deliveredCount / summary.totalCount) * 100)
      : 0;

  return (
    <div className="mt-6 space-y-6">
      {/* Period Selector Bar */}
      <div className="rounded-3xl border border-purple-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'daily', label: 'สรุปรายวัน' },
                { id: 'weekly', label: 'สรุปรายสัปดาห์' },
                { id: 'monthly', label: 'สรุปรายเดือน' },
                { id: 'yearly', label: 'สรุปรายปี' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPeriodMode(m.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  periodMode === m.id
                    ? 'bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 text-white shadow-sm'
                    : 'bg-purple-50/70 text-slate-700 hover:bg-purple-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50/40 px-3 py-1.5">
              <Calendar className="h-4 w-4 text-purple-600" />
              {periodMode === 'daily' && (
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-xs font-bold text-indigo-950 outline-none sm:text-sm"
                />
              )}
              {periodMode === 'weekly' && (
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-transparent text-xs font-bold text-indigo-950 outline-none sm:text-sm"
                  />
                  <span className="hidden text-xs text-purple-700 sm:inline">
                    ({weekBounds.start} – {weekBounds.end})
                  </span>
                </div>
              )}
              {periodMode === 'monthly' && (
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-transparent text-xs font-bold text-indigo-950 outline-none sm:text-sm"
                />
              )}
              {periodMode === 'yearly' && (
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="bg-transparent text-xs font-bold text-indigo-950 outline-none sm:text-sm"
                >
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr}>
                      ปี {yr} (พ.ศ. {Number(yr) + 543})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {periodMode === 'daily' && (
              <button
                type="button"
                onClick={() => setSelectedDate(today)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                วันนี้
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-600"
            >
              <Download className="h-3.5 w-3.5" />
              <span>ส่งออก Excel (CSV)</span>
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            กำลังแสดงข้อมูล <strong className="text-indigo-950">{periodLabel}</strong>
          </span>
          <span>
            รวมทั้งหมด{' '}
            <strong className="text-indigo-950">{summary.totalCount} ออเดอร์</strong> • ยอดเงินรวม{' '}
            <strong className="text-base text-violet-700">
              ฿{summary.totalBudget.toLocaleString()}
            </strong>
          </span>
        </div>
      </div>

      {/* 4 Core Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-500 to-teal-500 p-5 text-white shadow-md shadow-emerald-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-50">ยอดที่ยืนยันชำระแล้ว</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="font-display mt-2 text-3xl font-extrabold">
            ฿{summary.confirmedAmount.toLocaleString()}
          </div>
          <div className="mt-1 text-xs font-medium text-emerald-50">
            {summary.confirmedCount} ออเดอร์ ({confirmedRatio}% ของยอดรวม)
          </div>
        </div>

        <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-white shadow-md shadow-amber-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-50">ยอดที่ยังไม่ยืนยันชำระ</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="font-display mt-2 text-3xl font-extrabold">
            ฿{summary.unconfirmedAmount.toLocaleString()}
          </div>
          <div className="mt-1 text-xs font-medium text-amber-50">
            {summary.unconfirmedCount} ออเดอร์
            {summary.pendingSlipCount > 0 && ` (สลิปรอยืนยัน ${summary.pendingSlipCount})`}
          </div>
        </div>

        <div className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-600 to-indigo-600 p-5 text-white shadow-md shadow-violet-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-violet-100">งานที่ส่งมอบแล้ว</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <PackageCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="font-display mt-2 text-3xl font-extrabold">
            ฿{summary.deliveredAmount.toLocaleString()}
          </div>
          <div className="mt-1 text-xs font-medium text-violet-100">
            {summary.deliveredCount} งาน ({deliveredRatio}% ส่งเสร็จแล้ว)
          </div>
        </div>

        <div className="rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-500 to-pink-500 p-5 text-white shadow-md shadow-rose-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-100">งานที่ยังไม่ส่งมอบ</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <PackageOpen className="h-5 w-5" />
            </div>
          </div>
          <div className="font-display mt-2 text-3xl font-extrabold">
            ฿{summary.undeliveredAmount.toLocaleString()}
          </div>
          <div className="mt-1 text-xs font-medium text-rose-100">
            {summary.undeliveredCount} งานกำลังดำเนินการ / รอส่ง
          </div>
        </div>
      </div>

      {/* COLORFUL CATEGORY CHARTS: VERTICAL BAR CHART + DONUT CHART */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 1. Colorful Vertical Bar Chart by Category */}
        <div className="rounded-3xl border border-purple-200/80 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-xs">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-indigo-950">
                  กราฟยอดเงินแยกตามหมวดหมู่ (5 หมวด)
                </h3>
                <p className="text-[11px] text-slate-500">
                  แสดงยอดเงินรวมชัดเจนบนทุกแท่งกราฟ ({periodLabel})
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
              <Sparkles className="h-3.5 w-3.5" />
              รวม ฿{summary.totalBudget.toLocaleString()}
            </span>
          </div>

          {/* Vertical Bar Area */}
          <div className="mt-6 rounded-2xl bg-gradient-to-b from-purple-50/40 to-pink-50/30 p-4 pt-8">
            <div className="grid h-60 grid-cols-5 items-end gap-3 sm:gap-5">
              {categoryBreakdown.map((row) => {
                const palette = CATEGORY_COLORS[row.cat];
                return (
                  <div
                    key={row.cat}
                    className="flex h-full flex-col items-center justify-end gap-2"
                  >
                    {/* Clear Baht Value above bar */}
                    <div className="text-center">
                      <div
                        className={`font-display text-xs font-extrabold sm:text-sm ${
                          row.total > 0 ? palette.textClass : 'text-slate-400'
                        }`}
                      >
                        ฿{row.total.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">
                        {row.count} งาน
                      </div>
                    </div>

                    {/* Bar Column */}
                    <div className="flex w-full max-w-[56px] flex-1 items-end">
                      <div
                        className={`w-full rounded-t-2xl bg-gradient-to-t ${palette.barGradient} shadow-md transition-all duration-500`}
                        style={{
                          height: row.total > 0 ? `${row.heightPct}%` : '6px',
                          opacity: row.total > 0 ? 1 : 0.25,
                        }}
                      />
                    </div>

                    {/* Category Label */}
                    <div className="w-full truncate text-center font-display text-[11px] font-bold text-slate-700">
                      {CATEGORY_META[row.cat].shortLabel}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Colorful Mini Category Totals Strip */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {categoryBreakdown.map((row) => {
              const palette = CATEGORY_COLORS[row.cat];
              return (
                <div
                  key={row.cat}
                  className={`rounded-2xl border p-2.5 text-center ${palette.cardBg}`}
                >
                  <div className="truncate text-[10px] font-bold text-slate-600">
                    {CATEGORY_META[row.cat].shortLabel}
                  </div>
                  <div className={`font-display mt-0.5 text-sm font-extrabold ${palette.textClass}`}>
                    ฿{row.total.toLocaleString()}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500">
                    {row.sharePct}% • {row.count} งาน
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Colorful SVG Donut Chart — Revenue Share by Category */}
        <div className="flex flex-col justify-between rounded-3xl border border-purple-200/80 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-pink-500 text-white shadow-xs">
              <PieChart className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-indigo-950">
                สัดส่วนรายได้แต่ละหมวดหมู่
              </h3>
              <p className="text-[11px] text-slate-500">เปรียบเทียบเปอร์เซ็นต์และยอดเงินจริง</p>
            </div>
          </div>

          <div className="my-5 flex flex-col items-center justify-center sm:flex-row sm:gap-6">
            {/* SVG Donut */}
            <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
              <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="58"
                  fill="none"
                  stroke="#F3E8FF"
                  strokeWidth="22"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.cat}
                    cx="80"
                    cy="80"
                    r="58"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="22"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="butt"
                    className="transition-all duration-500"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold text-slate-400">ยอดรวม</span>
                <span className="font-display text-lg font-extrabold text-indigo-950">
                  ฿{summary.totalBudget.toLocaleString()}
                </span>
                <span className="text-[10px] font-semibold text-purple-600">
                  {summary.totalCount} ออเดอร์
                </span>
              </div>
            </div>

            {/* Colorful Legend */}
            <div className="mt-4 w-full flex-1 space-y-2 sm:mt-0">
              {categoryBreakdown.map((row) => {
                const palette = CATEGORY_COLORS[row.cat];
                return (
                  <div
                    key={row.cat}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/80 px-3 py-1.5 text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full shadow-xs"
                        style={{ backgroundColor: palette.hex }}
                      />
                      <span className="truncate font-semibold text-slate-700">
                        {CATEGORY_META[row.cat].shortLabel}
                      </span>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`font-display font-extrabold ${palette.textClass}`}>
                        ฿{row.total.toLocaleString()}
                      </span>
                      <span className="ml-1.5 text-[10px] font-bold text-slate-400">
                        ({row.sharePct}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Job Type Comparison Bar inside right column */}
          <div className="border-t border-slate-100 pt-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-indigo-950">
              <Wallet className="h-3.5 w-3.5 text-teal-600" />
              <span>ยอดแยกตามประเภทงาน (มีวิดีโอ / ไม่มีวิดีโอ)</span>
            </div>
            <div className="space-y-2.5">
              {jobTypeBreakdown.map((row) => (
                <div key={row.jt}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {JOB_TYPE_META[row.jt].shortLabel} ({row.count} งาน)
                    </span>
                    <span className="font-display font-extrabold text-indigo-950">
                      ฿{row.total.toLocaleString()}{' '}
                      <span className="text-[10px] font-semibold text-slate-400">
                        ({row.sharePct}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${JOB_TYPE_META[row.jt].gradient} transition-all duration-500`}
                      style={{ width: `${row.total > 0 ? Math.max(8, row.pct) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filtered Order List Table */}
      <div className="rounded-3xl border border-purple-200/70 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-indigo-950">
            รายการออเดอร์ในช่วงที่เลือก ({filteredOrders.length} รายการ)
          </h3>
          <span className="text-xs text-slate-500">คลิกแถวเพื่อเปิดจัดการหรือยืนยันสลิป</span>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/30 p-8 text-center text-sm text-slate-500">
            ยังไม่มีออเดอร์ในช่วงเวลาที่เลือก ({periodLabel}) — ลองเปลี่ยนเป็น{' '}
            <strong>สรุปรายเดือน</strong> หรือ <strong>สรุปรายปี</strong> เพื่อดูภาพรวมทั้งหมดครับ
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3 font-bold">รหัส / วันที่</th>
                  <th className="px-2 py-2.5 font-bold">ชื่องาน &amp; ลูกค้า</th>
                  <th className="px-2 py-2.5 font-bold">ประเภท / หมวด</th>
                  <th className="px-2 py-2.5 font-bold">สถานะการชำระ</th>
                  <th className="px-2 py-2.5 font-bold">สถานะส่งงาน</th>
                  <th className="py-2.5 pl-2 text-right font-bold">ยอดเงิน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => onSelectOrder(order.id)}
                    className="cursor-pointer transition hover:bg-purple-50/50"
                  >
                    <td className="py-3 pr-3">
                      <div className="font-mono font-bold text-violet-700">{order.id}</div>
                      <div className="text-[11px] text-slate-400">{order.createdAt}</div>
                    </td>
                    <td className="px-2 py-3">
                      <div className="font-display font-bold text-slate-900">{order.title}</div>
                      <div className="text-[11px] text-slate-500">{order.clientName}</div>
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-1">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                            JOB_TYPE_META[order.jobType].badgeClass
                          }`}
                        >
                          {JOB_TYPE_META[order.jobType].shortLabel}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                            CATEGORY_META[order.category].badgeClass
                          }`}
                        >
                          {CATEGORY_META[order.category].shortLabel}
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          PAYMENT_STATUS_META[order.paymentStatus].colorClass
                        }`}
                      >
                        {PAYMENT_STATUS_META[order.paymentStatus].label}
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          ORDER_STATUS_META[order.status].colorClass
                        }`}
                      >
                        {ORDER_STATUS_META[order.status].label}
                      </span>
                    </td>
                    <td className="py-3 pl-2 text-right font-display text-sm font-extrabold text-indigo-950">
                      ฿{order.budget.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
