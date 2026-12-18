import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  Film,
  ImagePlus,
  Lock,
  QrCode,
  Receipt,
  Search,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStudio } from '../store/studioStore';
import {
  CATEGORY_META,
  JOB_TYPE_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from '../data/seed';
import { OrderStatus } from '../types';
import { readImageAsDataUrl } from '../utils/imageUpload';
import { ReceiptModal } from './ReceiptModal';

const STATUS_STEPS: OrderStatus[] = [
  'new',
  'quoting',
  'in_production',
  'review',
  'completed',
];

interface ClientOrderTrackerProps {
  trackingQuery: string;
  onTrackingQueryChange: (val: string) => void;
}

export function ClientOrderTracker({
  trackingQuery,
  onTrackingQueryChange,
}: ClientOrderTrackerProps) {
  const { data, confirmClientDraft, submitClientRevision } = useStudio();
  const [selectedVersion, setSelectedVersion] = useState<number>(1);
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revTarget, setRevTarget] = useState<'lyrics' | 'video' | 'full_remake'>('lyrics');
  const [revNotes, setRevNotes] = useState('');
  const [revSlipUrl, setRevSlipUrl] = useState('');
  const [revError, setRevError] = useState<string | null>(null);
  const [revSuccess, setRevSuccess] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const trackedOrder = data.orders.find(
    (o) => o.id.toLowerCase() === trackingQuery.trim().toLowerCase()
  );

  const lyricsUsed = trackedOrder?.lyricsRevisionsUsed ?? 0;
  const videoUsed = trackedOrder?.videoRevisionsUsed ?? 0;
  const lyricsFreeLeft = Math.max(0, 2 - lyricsUsed);
  const videoFreeLeft = Math.max(0, 1 - videoUsed);

  const computedFee = (() => {
    if (revTarget === 'full_remake') return 500;
    if (revTarget === 'lyrics') return lyricsFreeLeft > 0 ? 0 : 300;
    return videoFreeLeft > 0 ? 0 : 300;
  })();

  const handleUploadRevSlip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setRevError(null);
      const url = await readImageAsDataUrl(file, 850);
      setRevSlipUrl(url);
    } catch {
      setRevError('ไม่สามารถอ่านไฟล์สลิปได้');
    }
  };

  const handleSubmitRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackedOrder) return;
    if (!revNotes.trim()) {
      setRevError('กรุณาระบุรายละเอียดจุดที่ต้องการแก้ไข');
      return;
    }
    if (computedFee > 0 && !revSlipUrl) {
      setRevError(`รายการนี้มีค่าบริการเพิ่มเติม ฿${computedFee} กรุณาแนบสลิปการโอนเงินก่อนส่งคำขอแก้ไข`);
      return;
    }

    submitClientRevision(trackedOrder.id, {
      target: revTarget,
      fee: computedFee,
      notes: revNotes.trim(),
      slipUrl: revSlipUrl || undefined,
    });
    setRevNotes('');
    setRevSlipUrl('');
    setRevError(null);
    setShowRevisionForm(false);
    setRevSuccess(
      computedFee > 0
        ? 'ส่งคำขอแก้ไขพร้อมสลิปโอนเงินเรียบร้อยแล้ว! เมื่อแอดมินตรวจสอบยอดแล้วจะดำเนินการแก้ไขทันที'
        : 'ส่งคำขอแก้ไขฟรีเรียบร้อยแล้ว! ทีมงานจะส่งดราฟต์ฉบับแก้ไขให้ตรวจภายใน 1–3 วัน'
    );
  };

  const handleCopyPrivateLink = () => {
    if (!trackedOrder) return;
    const url = `${window.location.origin}${window.location.pathname}?track=${trackedOrder.id}`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <section id="tracker" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
      <div className="storybook-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <img
              src="./mascot-cover.jpg"
              alt="Daily Studio"
              className="h-12 w-12 rounded-2xl border-2 border-purple-300 object-cover object-top shadow-sm"
            />
            <div>
              <h2 className="font-display text-2xl font-bold text-indigo-950">
                เช็กสถานะงาน &amp; ตรวจยืนยันดราฟต์แบบเรียลไทม์
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                กรอกรหัสออเดอร์เพื่อตรวจเนื้อเพลง, Storyboard, กดยืนยันผลิต, ขอแก้ไข หรือพิมพ์ใบเสร็จแนบสลิป
              </p>
            </div>
          </div>

          <div className="flex w-full max-w-md items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={trackingQuery}
                onChange={(e) => {
                  onTrackingQueryChange(e.target.value);
                  setRevSuccess(null);
                }}
                placeholder="กรอกรหัส เช่น DS-2026-002"
                className="w-full rounded-xl border border-purple-200 bg-white py-2.5 pl-10 pr-4 font-mono text-sm outline-none focus:border-violet-500"
              />
            </div>
          </div>
        </div>

        {/* Quick demo order pills */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">ลองกดดูรหัสตัวอย่าง:</span>
          {data.orders.slice(0, 4).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                onTrackingQueryChange(o.id);
                setRevSuccess(null);
              }}
              className={`rounded-lg px-2.5 py-1 font-mono font-semibold transition ${
                trackingQuery.toUpperCase() === o.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
              }`}
            >
              {o.id}
            </button>
          ))}
        </div>

        {trackedOrder ? (
          <div className="mt-6 space-y-5 rounded-2xl border border-purple-200/80 bg-white/95 p-5 sm:p-6">
            {/* Order Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-violet-700">
                    {trackedOrder.id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      JOB_TYPE_META[trackedOrder.jobType].badgeClass
                    }`}
                  >
                    {JOB_TYPE_META[trackedOrder.jobType].label}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      CATEGORY_META[trackedOrder.category].badgeClass
                    }`}
                  >
                    {CATEGORY_META[trackedOrder.category].shortLabel}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-xl font-bold text-slate-900">
                  {trackedOrder.title}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>
                    ลูกค้า: {trackedOrder.clientName.slice(0, 3)}*** (ซ่อนข้อมูลส่วนตัวเพื่อความปลอดภัย)
                  </span>
                  <span>• กำหนดส่งประมาณ: {trackedOrder.deadline}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPrivateLink}
                  className="inline-flex items-center gap-1 rounded-xl border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copiedLink ? 'คัดลอกลิงก์แล้ว!' : 'ลิงก์ติดตามส่วนตัว'}</span>
                </button>
                {(trackedOrder.paymentStatus === 'paid' || trackedOrder.receiptNumber) && (
                  <button
                    type="button"
                    onClick={() => setShowReceipt(true)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    <span>ใบเสร็จรับเงิน + สลิป</span>
                  </button>
                )}
              </div>
            </div>

            {/* Status Badges + 5-step progress */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  ORDER_STATUS_META[trackedOrder.status].colorClass
                }`}
              >
                {ORDER_STATUS_META[trackedOrder.status].label}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  PAYMENT_STATUS_META[trackedOrder.paymentStatus].colorClass
                }`}
              >
                {PAYMENT_STATUS_META[trackedOrder.paymentStatus].label}
              </span>
              <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-800">
                แก้เนื้อเพลงฟรีเหลือ {lyricsFreeLeft}/2 • แก้วิดีโอ/ซับฟรีเหลือ {videoFreeLeft}/1
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {STATUS_STEPS.map((st, idx) => {
                const currentIdx = ORDER_STATUS_META[trackedOrder.status].stepIndex;
                const done = idx <= currentIdx;
                return (
                  <div key={st} className="flex flex-col gap-1.5">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        done
                          ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500'
                          : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`text-[11px] font-medium leading-tight ${
                        done ? 'text-slate-800' : 'text-slate-400'
                      }`}
                    >
                      {ORDER_STATUS_META[st].label}
                    </span>
                  </div>
                );
              })}
            </div>

            {revSuccess && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                {revSuccess}
              </div>
            )}

            {/* CLIENT DRAFT APPROVAL (VIEW-ONLY PROTECTED UNTIL FINAL HANDOVER) */}
            {((trackedOrder.lyricDrafts && trackedOrder.lyricDrafts.length > 0) ||
              trackedOrder.storyboard) && (
              <div
                onContextMenu={(e) => {
                  if (!trackedOrder.finalHandoverApproved) e.preventDefault();
                }}
                onCopy={(e) => {
                  if (!trackedOrder.finalHandoverApproved) e.preventDefault();
                }}
                className={`relative rounded-2xl border-2 border-purple-200 bg-purple-50/40 p-4 sm:p-5 ${
                  !trackedOrder.finalHandoverApproved ? 'select-none' : ''
                }`}
              >
                {!trackedOrder.finalHandoverApproved && (
                  <div className="mb-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-900">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>
                      โหมดเปิดดูเพื่อตรวจเท่านั้น — ปิดการคัดลอก/บันทึกชั่วคราว จนกว่าแอดมินจะกดยืนยันว่าลูกค้ารับงานต้นฉบับแล้ว
                    </span>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-purple-600" />
                    <h4 className="font-display text-sm font-bold text-indigo-950 sm:text-base">
                      ตรวจดราฟต์เนื้อเพลง &amp; Storyboard วิดีโอ (กดยืนยันเพื่อเริ่มผลิต)
                    </h4>
                  </div>
                  {trackedOrder.draftConfirmedByClient ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      ยืนยันแล้ว (เลือกแบบที่ {trackedOrder.confirmedLyricVersion || 1})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                      <AlertCircle className="h-3.5 w-3.5" />
                      รอลูกค้ากดยืนยันก่อนผลิตดนตรี/วิดีโอ
                    </span>
                  )}
                </div>

                {/* Version Selector Tabs */}
                {trackedOrder.lyricDrafts && trackedOrder.lyricDrafts.length > 0 && (
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-2">
                      {trackedOrder.lyricDrafts.map((draft) => {
                        const active = selectedVersion === draft.version;
                        return (
                          <button
                            key={draft.version}
                            type="button"
                            onClick={() => setSelectedVersion(draft.version)}
                            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                              active
                                ? 'bg-violet-600 text-white shadow-xs'
                                : 'bg-white text-slate-700 ring-1 ring-purple-200 hover:bg-purple-50'
                            }`}
                          >
                            {draft.label}
                          </button>
                        );
                      })}
                    </div>

                    {(() => {
                      const activeDraft =
                        trackedOrder.lyricDrafts.find((d) => d.version === selectedVersion) ||
                        trackedOrder.lyricDrafts[0];
                      return (
                        <div className="relative mt-3 overflow-hidden whitespace-pre-line rounded-2xl border border-purple-200/80 bg-white p-4 text-xs leading-relaxed text-slate-800 sm:text-sm">
                          {!trackedOrder.finalHandoverApproved && (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.07]">
                              <span className="-rotate-12 font-display text-2xl font-extrabold text-purple-900">
                                DAILY STUDIO PREVIEW • ห้ามบันทึก
                              </span>
                            </div>
                          )}
                          <div className="relative">{activeDraft.lyrics}</div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {trackedOrder.storyboard && (
                  <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <Film className="h-4 w-4 text-amber-600" />
                      <span>Storyboard ลำดับฉากวิดีโอ</span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-amber-950">
                      {trackedOrder.storyboard}
                    </p>
                  </div>
                )}

                {/* Confirm or Request Revision Buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => confirmClientDraft(trackedOrder.id, selectedVersion)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      ยืนยันใช้แบบที่ {selectedVersion} &amp; Storyboard เพื่อเริ่มผลิตทันที
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRevisionForm((s) => !s)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300 bg-white px-4 py-2.5 text-xs font-bold text-purple-700 hover:bg-purple-50"
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>ขอแก้ไขเนื้อเพลง / วิดีโอ</span>
                  </button>
                </div>
              </div>
            )}

            {/* If no drafts yet, still let client open revision request if needed */}
            {!(trackedOrder.lyricDrafts && trackedOrder.lyricDrafts.length > 0) &&
              !trackedOrder.storyboard && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowRevisionForm((s) => !s)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-xs font-bold text-purple-700 hover:bg-purple-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>ส่งคำขอแก้ไขงาน</span>
                  </button>
                </div>
              )}

            {/* REVISION REQUEST FORM (FREE OR PAID WITH QR + SLIP) */}
            {showRevisionForm && (
              <form
                onSubmit={handleSubmitRevision}
                className="space-y-4 rounded-2xl border-2 border-amber-300 bg-amber-50/50 p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-bold text-indigo-950">
                    แบบฟอร์มขอแก้ไขงาน (ตามบรีฟที่ตกลง)
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowRevisionForm(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setRevTarget('lyrics')}
                    className={`rounded-xl border p-3 text-left text-xs transition ${
                      revTarget === 'lyrics'
                        ? 'border-violet-600 bg-white ring-2 ring-violet-500/20'
                        : 'border-slate-200 bg-white/70'
                    }`}
                  >
                    <div className="font-bold text-slate-900">แก้ไขเนื้อเพลง (ไม่เกิน 5 จุด)</div>
                    <div className="mt-0.5 font-semibold text-violet-700">
                      {lyricsFreeLeft > 0
                        ? `ฟรี! (เหลือ ${lyricsFreeLeft}/2 ครั้ง)`
                        : 'เกินสิทธิ์ฟรี: +฿300'}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRevTarget('video')}
                    className={`rounded-xl border p-3 text-left text-xs transition ${
                      revTarget === 'video'
                        ? 'border-violet-600 bg-white ring-2 ring-violet-500/20'
                        : 'border-slate-200 bg-white/70'
                    }`}
                  >
                    <div className="font-bold text-slate-900">แก้ไขวิดีโอ / ซับไตเติ้ล</div>
                    <div className="mt-0.5 font-semibold text-violet-700">
                      {videoFreeLeft > 0
                        ? `ฟรี! (เหลือ ${videoFreeLeft}/1 ครั้ง)`
                        : 'เกินสิทธิ์ฟรี: +฿300'}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRevTarget('full_remake')}
                    className={`rounded-xl border p-3 text-left text-xs transition ${
                      revTarget === 'full_remake'
                        ? 'border-rose-500 bg-white ring-2 ring-rose-500/20'
                        : 'border-slate-200 bg-white/70'
                    }`}
                  >
                    <div className="font-bold text-slate-900">เปลี่ยนแนว / แต่งใหม่ทั้งหมด</div>
                    <div className="mt-0.5 font-semibold text-rose-600">ค่าบริการ +฿500</div>
                  </button>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    ระบุรายละเอียดจุดที่ต้องการแก้ไข *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={revNotes}
                    onChange={(e) => setRevNotes(e.target.value)}
                    placeholder="เช่น เปลี่ยนคำในท่อนฮุคบรรทัดที่ 2 เป็นคำว่า..., ปรับตัวหนังสือซับไตเติ้ลให้ใหญ่ขึ้น..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs outline-none focus:border-violet-500"
                  />
                </div>

                {/* Paid Extra Revision QR + Slip Upload */}
                {computedFee > 0 && (
                  <div className="grid gap-4 rounded-2xl border border-purple-200 bg-white p-4 sm:grid-cols-2">
                    <div className="text-xs">
                      <div className="font-bold text-rose-600">
                        ยอดชำระค่าแก้ไขเพิ่มเติม: ฿{computedFee.toLocaleString()}
                      </div>
                      <div className="mt-1 text-slate-600">
                        {data.profile.paymentConfig.bankName} •{' '}
                        <span className="font-mono font-bold">
                          {data.profile.paymentConfig.accountNumber}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-col items-center justify-center rounded-xl border border-dashed border-purple-200 bg-purple-50/40 p-2">
                        {data.profile.paymentConfig.qrCodesByAmount?.[String(computedFee)] ||
                        data.profile.paymentConfig.qrCodeUrl ? (
                          <>
                            <img
                              src={
                                data.profile.paymentConfig.qrCodesByAmount?.[String(computedFee)] ||
                                data.profile.paymentConfig.qrCodeUrl
                              }
                              alt={`QR ชำระค่าแก้ไข ฿${computedFee}`}
                              className="max-h-36 rounded-lg object-contain"
                            />
                            <span className="mt-1 text-[10px] font-bold text-purple-700">
                              {data.profile.paymentConfig.qrCodesByAmount?.[String(computedFee)]
                                ? `QR ระบุยอด ฿${computedFee} (สแกนจ่ายทันที)`
                                : `QR แบบไม่ระบุจำนวนเงิน (กรอกยอด ฿${computedFee} บาท)`}
                            </span>
                          </>
                        ) : (
                          <div className="py-3 text-center text-[11px] text-slate-500">
                            <QrCode className="mx-auto mb-1 h-6 w-6 text-purple-400" />
                            โอนเข้าเลขบัญชีด้านบน
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        แนบสลิปโอนค่าแก้ไข ฿{computedFee} *
                      </label>
                      {revSlipUrl ? (
                        <div className="relative rounded-xl border border-emerald-200 bg-emerald-50/40 p-2">
                          <img
                            src={revSlipUrl}
                            alt="สลิปค่าแก้ไข"
                            className="mx-auto max-h-36 rounded-lg object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => setRevSlipUrl('')}
                            className="absolute right-2 top-2 rounded-full bg-slate-900/70 p-1 text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-purple-200 bg-purple-50/30 p-5 text-center hover:border-violet-400">
                          <ImagePlus className="h-6 w-6 text-purple-500" />
                          <span className="mt-1 text-xs font-bold text-indigo-950">
                            อัปโหลดรูปสลิปโอนเงิน
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleUploadRevSlip}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                )}

                {revError && (
                  <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {revError}
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {computedFee > 0
                      ? `ส่งคำขอแก้ไข + สลิป (฿${computedFee})`
                      : 'ส่งคำขอแก้ไขฟรี'}
                  </span>
                </button>
              </form>
            )}

            {/* Checklist + Deliverables */}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50/80 p-4 ring-1 ring-slate-200/80">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="font-display text-sm font-bold text-slate-800">
                    ความคืบหน้าการผลิต
                  </h4>
                  <span className="text-xs font-semibold text-violet-700">
                    {trackedOrder.checklist.filter((c) => c.done).length}/
                    {trackedOrder.checklist.length} ขั้นตอน
                  </span>
                </div>
                <ul className="space-y-2">
                  {trackedOrder.checklist.map((chk) => (
                    <li key={chk.id} className="flex items-center gap-2.5 text-xs sm:text-sm">
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          chk.done ? 'text-emerald-500' : 'text-slate-300'
                        }`}
                      />
                      <span
                        className={chk.done ? 'font-medium text-slate-800' : 'text-slate-500'}
                      >
                        {chk.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-slate-50/80 p-4 ring-1 ring-slate-200/80">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-slate-800">
                    ไฟล์ดราฟต์ &amp; ไฟล์ส่งมอบสมบูรณ์ (MP3 / WAV / Full HD)
                  </h4>
                  {trackedOrder.finalHandoverApproved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      <ShieldCheck className="h-3 w-3" />
                      ปลดล็อกรับงานต้นฉบับแล้ว
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                      <Lock className="h-3 w-3" />
                      รอแอดมินยืนยันรับงานต้นฉบับ
                    </span>
                  )}
                </div>

                {trackedOrder.deliverables.length === 0 ? (
                  <div className="rounded-xl bg-white p-4 text-xs text-slate-500">
                    ยังไม่มีไฟล์แนบในขณะนี้ เมื่อสตูดิโออัปโหลดดราฟต์หรือไฟล์เสร็จสมบูรณ์จะแสดงที่นี่ทันที
                  </div>
                ) : !trackedOrder.finalHandoverApproved ? (
                  <div
                    onContextMenu={(e) => e.preventDefault()}
                    className="select-none space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs"
                  >
                    <div className="font-bold text-amber-900">
                      มีไฟล์พร้อมรอส่งมอบ {trackedOrder.deliverables.length} รายการ (เปิดดูได้อย่างเดียว • ล็อกการบันทึก/ดาวน์โหลดชั่วคราว)
                    </div>
                    <ul className="space-y-1 text-amber-950/90">
                      {trackedOrder.deliverables.map((del) => (
                        <li key={del.id} className="flex items-center gap-2">
                          <Lock className="h-3.5 w-3.5 text-amber-600" />
                          <span>{del.label}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="text-[11px] text-amber-800">
                      * เมื่อลูกค้ายืนยันความถูกต้องและแอดมินกดอนุมัติส่งมอบต้นฉบับ ปุ่มดาวน์โหลดไฟล์ทั้งหมดจะปลดล็อกให้ทันทีค่ะ
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {trackedOrder.deliverables.map((del) => (
                      <a
                        key={del.id}
                        href={del.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50/50"
                      >
                        <span>{del.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-emerald-600" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            ไม่พบรหัสออเดอร์ &ldquo;{trackingQuery}&rdquo; — กรุณาตรวจสอบรหัสอีกครั้ง
          </div>
        )}
      </div>

      {showReceipt && trackedOrder && (
        <ReceiptModal
          order={trackedOrder}
          profile={data.profile}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </section>
  );
}
