import { CheckCircle2, Printer, Receipt, X } from 'lucide-react';
import { StudioOrder, StudioProfile } from '../types';
import { CATEGORY_META, JOB_TYPE_META, PAYMENT_STATUS_META } from '../data/seed';
import { CrescentMoonDoodle, SaturnDoodle } from './DoodleDecorations';

interface ReceiptModalProps {
  order: StudioOrder;
  profile: StudioProfile;
  onClose: () => void;
}

export function ReceiptModal({ order, profile, onClose }: ReceiptModalProps) {
  const verifiedExtraTotal = (order.extraRevisions ?? [])
    .filter((r) => r.fee > 0 && r.verified)
    .reduce((sum, r) => sum + r.fee, 0);
  const grandTotal = order.budget + verifiedExtraTotal;
  const receiptNo = order.receiptNumber || `RCP-${order.id}`;
  const issuedDate = order.receiptIssuedAt || order.createdAt;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2 text-indigo-950">
            <Receipt className="h-5 w-5 text-purple-600" />
            <span className="font-display text-sm font-bold sm:text-base">
              ใบเสร็จรับเงิน &amp; หลักฐานการชำระเงิน
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>พิมพ์ / บันทึก PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div id="printable-receipt" className="flex-1 overflow-y-auto p-6 text-slate-800 sm:p-8">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-purple-100 pb-5">
            <div className="flex items-center gap-3">
              <img
                src="./mascot-cover.jpg"
                alt="Daily Studio"
                className="h-14 w-14 rounded-2xl border-2 border-purple-200 object-cover object-top"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display text-xl font-extrabold text-indigo-950">
                    {profile.studioName}
                  </h2>
                  <CrescentMoonDoodle className="h-5 w-5" />
                  <SaturnDoodle className="h-5 w-6" />
                </div>
                <div className="text-xs font-semibold text-purple-700">
                  Music &amp; Kids Animation (AI-Assisted Studio)
                </div>
                <div className="text-[11px] text-slate-500">
                  LINE: {profile.lineId} • Email: {profile.email}
                </div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{PAYMENT_STATUS_META[order.paymentStatus].label}</span>
              </div>
              <div className="mt-2 font-mono text-sm font-bold text-indigo-950">
                เลขที่ใบเสร็จ: {receiptNo}
              </div>
              <div className="text-xs text-slate-500">วันที่ออก: {issuedDate}</div>
            </div>
          </div>

          {/* Client & Order Info */}
          <div className="mt-5 grid gap-3 rounded-2xl bg-purple-50/60 p-4 text-xs sm:grid-cols-2">
            <div>
              <div className="text-slate-500">ออกให้แก่ลูกค้า</div>
              <div className="font-display mt-0.5 text-sm font-bold text-indigo-950">
                {order.clientName}
              </div>
              <div className="text-slate-600">{order.clientContact}</div>
            </div>
            <div>
              <div className="text-slate-500">รหัสอ้างอิงออเดอร์</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-purple-700">{order.id}</div>
              <div className="text-slate-600">
                ช่องทางส่งมอบ: {order.deliveryChannel || 'ตามที่ตกลง'}
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2.5 font-bold">รายการบริการจัดทำผลงาน</th>
                  <th className="px-4 py-2.5 text-right font-bold">จำนวนเงิน (บาท)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-3">
                    <div className="font-display font-bold text-slate-900">{order.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {JOB_TYPE_META[order.jobType].label} • {CATEGORY_META[order.category].shortLabel}
                      {order.videoSize ? ` • ${order.videoSize}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                    ฿{order.budget.toLocaleString()}
                  </td>
                </tr>

                {(order.extraRevisions ?? [])
                  .filter((r) => r.fee > 0)
                  .map((rev) => (
                    <tr key={rev.id}>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-slate-800">
                          ค่าบริการแก้ไขเพิ่มเติม (
                          {rev.target === 'full_remake'
                            ? 'เปลี่ยนแนวเพลง/แต่งใหม่ทั้งหมด'
                            : 'แก้ไขเพิ่มเติมนอกสิทธิ์ฟรี'}
                          )
                        </div>
                        <div className="text-[11px] text-slate-500">{rev.notes}</div>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-900">
                        ฿{rev.fee.toLocaleString()}
                      </td>
                    </tr>
                  ))}
              </tbody>
              <tfoot className="bg-purple-50/70">
                <tr>
                  <td className="px-4 py-3 font-display text-sm font-bold text-indigo-950">
                    ยอดชำระรวมสุทธิ
                  </td>
                  <td className="px-4 py-3 text-right font-display text-lg font-extrabold text-violet-700">
                    ฿{grandTotal.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Attached Transfer Slip(s) */}
          <div className="mt-5 rounded-2xl border border-slate-200 p-4">
            <div className="text-xs font-bold text-slate-700">
              หลักฐานสลิปการโอนเงินของลูกค้า (แนบประกอบใบเสร็จ)
            </div>
            {order.paymentSlipUrl ? (
              <div className="mt-3 flex flex-wrap items-start gap-4">
                <img
                  src={order.paymentSlipUrl}
                  alt="สลิปการโอนเงินหลัก"
                  className="max-h-56 rounded-xl border border-slate-200 object-contain shadow-xs"
                />
                <div className="space-y-1 text-xs text-slate-600">
                  <div>
                    บัญชีรับเงิน: <strong>{profile.paymentConfig.bankName}</strong>
                  </div>
                  <div>
                    เลขบัญชี: <span className="font-mono">{profile.paymentConfig.accountNumber}</span>
                  </div>
                  <div>
                    ยอดโอนตามสลิป:{' '}
                    <strong className="text-emerald-700">
                      ฿{(order.paidAmount ?? order.budget).toLocaleString()}
                    </strong>
                  </div>
                  {order.paidAt && <div>เวลาส่งสลิป: {order.paidAt}</div>}
                </div>
              </div>
            ) : (
              <div className="mt-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                ออเดอร์นี้ยืนยันการชำระเงินโดยแอดมิน (ไม่มีรูปสลิปแนบในระบบ)
              </div>
            )}

            {/* Extra revision slips if any */}
            {(order.extraRevisions ?? []).some((r) => r.slipUrl) && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="mb-2 text-[11px] font-bold text-slate-600">
                  สลิปค่าบริการแก้ไขเพิ่มเติม:
                </div>
                <div className="flex flex-wrap gap-3">
                  {(order.extraRevisions ?? [])
                    .filter((r) => r.slipUrl)
                    .map((rev) => (
                      <img
                        key={rev.id}
                        src={rev.slipUrl}
                        alt="สลิปค่าแก้ไข"
                        className="max-h-36 rounded-xl border border-slate-200 object-contain"
                      />
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 text-center text-[11px] text-slate-400">
            ขอบคุณที่ไว้วางใจ {profile.studioName} • ผลงานสร้างสรรค์ด้วยเครื่องมือ AI ผสานทีมครีเอทีฟ
          </div>
        </div>
      </div>
    </div>
  );
}
