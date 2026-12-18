import { AlertTriangle, HelpCircle, ShieldCheck, Sparkles, X } from 'lucide-react';

export type InfoModalType = 'terms_large' | 'faq_medium' | 'tip_mini' | null;

interface StudioModalsProps {
  activeModal: InfoModalType;
  onClose: () => void;
}

export function StudioModals({ activeModal, onClose }: StudioModalsProps) {
  if (!activeModal) return null;

  // 1. MINI CORNER POPUP (สำคัญน้อย / เกร็ดน่ารัก)
  if (activeModal === 'tip_mini') {
    return (
      <div className="fixed bottom-20 right-4 z-50 w-[300px] max-w-[calc(100vw-2rem)] rounded-3xl border-2 border-amber-200 bg-white/95 p-4 text-slate-800 shadow-2xl backdrop-blur-md sm:right-6">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>เกร็ดน่ารักก่อนสั่งทำเพลง ✨</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          แนะนำให้ <strong>ไม่ระบุความยาวตายตัว</strong> เพื่อให้เพลงและวิดีโอมีความยาว <strong>2–5 นาที</strong> ตามเรื่องราวที่เล่าได้ลงตัวที่สุด และอย่าลืมใส่ <strong>ชื่อเฉพาะหรือประโยคเด็ด</strong> ลงในบรีฟเพื่อให้เพลงพิเศษไม่เหมือนใครนะคะ!
        </p>
      </div>
    );
  }

  // 2. MEDIUM MODAL (สำคัญปานกลาง — FAQ กระชับสำหรับมือถือ)
  if (activeModal === 'faq_medium') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-xs">
        <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-purple-100 bg-purple-50/70 px-5 py-3.5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-indigo-950">
              <HelpCircle className="h-5 w-5 text-purple-600" />
              <span>คำถามที่พบบ่อย (FAQ)</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-white hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-5 text-xs leading-relaxed text-slate-700">
            <div className="rounded-2xl bg-purple-50/50 p-3.5">
              <div className="font-display font-bold text-indigo-950">Q: ใช้เวลาทำนานแค่ไหน?</div>
              <p className="mt-1">
                ส่งดราฟต์เนื้อเพลง/Storyboard ให้ตรวจใน <strong>1–3 วัน</strong> หลังชำระเงิน (หากมีแก้จะส่งดราฟต์ใหม่ใน 1–3 วัน) <strong>เน้นย้ำให้กดยืนยันเนื้อเพลง/Storyboard</strong> ก่อนเริ่มผลิต จากนั้นส่งมอบงานสมบูรณ์ใน <strong>3–7 วันทำการ</strong> (เพลง + วิดีโอ <strong>5–10 วันทำการ</strong>) —{' '}
                <strong className="text-violet-700">
                  รวมระยะเวลาทั้งหมดแล้วลูกค้าจะได้รับงานภายใน 15–20 วันทำการ
                </strong>
              </p>
            </div>
            <div className="rounded-2xl bg-purple-50/50 p-3.5">
              <div className="font-display font-bold text-indigo-950">Q: ไม่มีพื้นฐานดนตรี สั่งทำได้ไหม?</div>
              <p className="mt-1">
                ได้เลยค่ะ แค่เล่าเรื่องย่อ ความรู้สึก หรือชื่อเฉพาะ ทีมงานช่วยเรียบเรียงคำร้องและออกแบบอารมณ์เพลงให้เอง
              </p>
            </div>
            <div className="rounded-2xl bg-purple-50/50 p-3.5">
              <div className="font-display font-bold text-indigo-950">Q: แก้ไขงานได้กี่ครั้ง?</div>
              <p className="mt-1">
                แก้เนื้อเพลงฟรี <strong>2 ครั้ง</strong> (เลือกแบบต้นฉบับ / แก้ครั้งที่ 1 / แก้ครั้งที่ 2 ได้) และแก้วิดีโอ/ซับไตเติ้ลฟรี <strong>1 ครั้ง</strong> หากแก้เกิน (ไม่เกิน 5 จุด) คิดเพิ่ม <strong>฿300/ครั้ง</strong> หรือเปลี่ยนแนว/แต่งเนื้อใหม่ทั้งหมดหลังผลิตเสียงแล้ว คิดเพิ่ม <strong>฿500</strong> (โอนแนบสลิปก่อนบันทึกการแก้ไข)
              </p>
            </div>
            <div className="rounded-2xl bg-purple-50/50 p-3.5">
              <div className="font-display font-bold text-indigo-950">Q: จะได้รับไฟล์อะไรบ้าง?</div>
              <p className="mt-1">
                <strong>เฉพาะเพลง:</strong> MP3 + WAV คุณภาพสูง + ข้อความเนื้อเพลง<br />
                <strong>มีวิดีโอ:</strong> ไฟล์วิดีโอสูงสุด 1080p HD เลือกได้ทั้งแนวตั้ง 9:16 (TikTok/Reels/Shorts) หรือแนวนอน 16:9 (YouTube) พร้อมซับไตเติ้ลซิงก์ตรงจังหวะ + ใบเสร็จรับเงินแนบสลิป
              </p>
            </div>
            <div className="rounded-2xl bg-purple-50/50 p-3.5">
              <div className="font-display font-bold text-indigo-950">Q: งานที่ใช้ AI สร้างจะฟังธรรมชาติไหม?</div>
              <p className="mt-1">
                ทุกชิ้นงานผ่านการแต่งเนื้อเพลงจริง คัดเทคเสียงร้อง ปรับจังหวะ มิกซ์เสียง และตัดต่อกราฟิกโดยทีมงาน Daily Studio เพื่อให้ฟังสบายหูและตรงอารมณ์ที่สุดค่ะ
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. LARGE MODAL (สำคัญมาก — เงื่อนไข & สิทธิ์การใช้งาน + ข้อควรระวังยิงแอด กระชับพอดีจอมือถือ)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-5">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-rose-100 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 px-5 py-4 text-white">
          <div className="flex items-center gap-2 font-display text-sm font-bold sm:text-base">
            <ShieldCheck className="h-5 w-5" />
            <span>เงื่อนไข &amp; สิทธิ์การใช้งาน (อ่านก่อนสั่งทำ)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5 text-xs leading-relaxed text-slate-700 sm:text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <div className="font-display font-bold text-emerald-900">
                1. ใช้ส่วนตัว &amp; โซเชียล (Personal)
              </div>
              <p className="mt-1 text-xs">
                เปิดฟังส่วนตัว มอบเป็นของขวัญ หรือโพสต์ลง Facebook, IG, TikTok, YouTube ทั่วไปได้ฟรี ไม่มีค่าใช้จ่ายเพิ่ม
              </p>
            </div>
            <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-3.5">
              <div className="font-display font-bold text-violet-900">
                2. เชิงพาณิชย์ (Commercial)
              </div>
              <p className="mt-1 text-xs">
                ใช้ประกอบโฆษณา ยิงแอด โปรโมตแบรนด์ หรือลงช่องสร้างรายได้ แจ้งทีมงานในบรีฟเพื่อดูแลสิทธิ์ให้เหมาะสม (ผลงานอาจมีลายน้ำ/ป้าย AI ตามนโยบายแพลตฟอร์ม)
              </p>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-3.5">
              <div className="font-display font-bold text-sky-900">
                3. การเปิดเผยเครื่องมือ AI
              </div>
              <p className="mt-1 text-xs">
                ใช้ AI ช่วยสร้างดนตรี เสียงร้อง และภาพกราฟิก ควบคู่การแต่งเนื้อร้องและตัดต่อโดยทีมงาน เงื่อนไขลิขสิทธิ์เป็นไปตามนโยบายแพลตฟอร์มและกฎหมาย
              </p>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5">
              <div className="font-display font-bold text-rose-900">
                4. ตัวอย่างผลงาน &amp; การคืนเงิน
              </div>
              <p className="mt-1 text-xs">
                สตูดิโออาจนำบางส่วนแสดงเป็นตัวอย่าง (แจ้งเก็บเป็นความลับได้ในฟอร์ม) • งานสั่งทำเฉพาะบุคคล เมื่อเริ่มแต่งเนื้อ/ผลิตเสียงแล้วไม่สามารถยกเลิกหรือคืนเงินได้
              </p>
            </div>
          </div>

          {/* Critical Ad-Running Warning */}
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
            <div className="flex items-center gap-2 font-display text-xs font-extrabold text-amber-900 sm:text-sm">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>ข้อควรระวังเวลายิงแอดบนแพลตฟอร์มต่างๆ</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-950">
              • <strong>TikTok / Facebook / Instagram / YouTube Ads:</strong> แม้จะอนุญาตให้ใช้งาน แต่ระบบตรวจจับลิขสิทธิ์อัตโนมัติ (Content ID) ของแต่ละแพลตฟอร์มทำงานแยกจากกัน บางครั้งอาจเผลอคล้ายเพลงอื่นในระบบ หรือถูกมองว่าเป็นเพลง AI แนะนำให้เลือกติ๊ก{' '}
              <strong>เปิดเผยการใช้ AI (AI-generated content)</strong> หากแพลตฟอร์มมีช่องให้ระบุ และเก็บใบเสร็จรับเงิน/หลักฐานการสั่งทำไว้เผื่อยื่นอุทธรณ์
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 px-5 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-violet-600"
          >
            รับทราบและเข้าใจเงื่อนไข
          </button>
        </div>
      </div>
    </div>
  );
}
