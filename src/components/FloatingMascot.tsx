import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useStudio } from '../store/studioStore';
import { CATEGORY_META } from '../data/seed';

interface ChatMsg {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

const QUICK_QUESTIONS = [
  'ราคาเท่าไหร่บ้าง?',
  'ใช้เวลากี่วันได้รับงาน?',
  'แก้ไขได้กี่ครั้ง?',
  'ใช้ AI ทำใช่ไหม?',
  'ยิงแอด / เชิงพาณิชย์ได้ไหม?',
  'ชำระเงินยังไง?',
  'ช่องทางติดต่อ',
];

function CloudCatSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className}>
      <path
        d="M24 68C16 68 12 61 15 54C11 47 16 38 25 38C28 28 38 22 49 24C58 20 71 25 74 36C83 37 88 46 84 54C88 61 83 68 74 68H24Z"
        fill="#FFFFFF"
        stroke="#A855F7"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M31 32L27 16L42 25" fill="#F3E8FF" stroke="#A855F7" strokeWidth="3" strokeLinejoin="round" />
      <path d="M68 32L73 16L58 25" fill="#FCE7F3" stroke="#A855F7" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="40" cy="48" r="3.2" fill="#312E81" />
      <circle cx="60" cy="48" r="3.2" fill="#312E81" />
      <ellipse cx="33" cy="53" rx="4.5" ry="2.5" fill="#F9A8D4" opacity="0.85" />
      <ellipse cx="67" cy="53" rx="4.5" ry="2.5" fill="#F9A8D4" opacity="0.85" />
      <path d="M46 53C48 56 50 56 50 53C50 56 52 56 54 53" stroke="#312E81" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function MoonRabbitSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className}>
      <path
        d="M66 14C50 15 37 28 37 45C37 62 51 76 68 76C75 76 82 73 87 68C75 70 64 62 61 50C58 38 65 25 76 20C73 16 70 14 66 14Z"
        fill="#FEF08A"
        stroke="#EAB308"
        strokeWidth="2.6"
      />
      <ellipse cx="37" cy="28" rx="6.5" ry="16" transform="rotate(-10 37 28)" fill="#FFFDF9" stroke="#9333EA" strokeWidth="2.8" />
      <ellipse cx="52" cy="27" rx="6.5" ry="16" transform="rotate(8 52 27)" fill="#FFFDF9" stroke="#9333EA" strokeWidth="2.8" />
      <ellipse cx="37" cy="29" rx="3" ry="9" transform="rotate(-10 37 29)" fill="#FBCFE8" />
      <ellipse cx="52" cy="28" rx="3" ry="9" transform="rotate(8 52 28)" fill="#FBCFE8" />
      <circle cx="45" cy="54" r="21" fill="#FFFFFF" stroke="#9333EA" strokeWidth="2.8" />
      <circle cx="38" cy="52" r="3" fill="#1E1B4B" />
      <circle cx="52" cy="52" r="3" fill="#1E1B4B" />
      <ellipse cx="32" cy="57" rx="4" ry="2.4" fill="#F9A8D4" />
      <ellipse cx="58" cy="57" rx="4" ry="2.4" fill="#F9A8D4" />
      <path d="M43 57L45 59L47 57" stroke="#9333EA" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="72" r="6" fill="#E9D5FF" stroke="#9333EA" strokeWidth="2" />
      <path d="M10 74C16 78 26 76 30 70" stroke="#A855F7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function LanternSnailSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className}>
      <circle cx="42" cy="54" r="21" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="2.8" />
      <path
        d="M42 40C50 40 55 46 55 54C55 61 49 66 42 66C36 66 32 61 32 55C32 50 36 47 41 47C45 47 47 50 47 53"
        stroke="#7C3AED"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M22 74H72C79 74 83 68 81 61C79 54 72 52 67 56L58 64H25C20 64 18 74 22 74Z"
        fill="#FEF3C7"
        stroke="#D97706"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M71 54L69 40" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M77 55L81 42" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="69" cy="39" r="3" fill="#1E1B4B" />
      <circle cx="81" cy="41" r="3" fill="#1E1B4B" />
      <path d="M81 41L89 48" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
      <rect x="83" y="48" width="12" height="15" rx="5" fill="#FDE047" stroke="#EA580C" strokeWidth="2.2" />
    </svg>
  );
}

export function FloatingMascot() {
  const { settings } = useTheme();
  const { data } = useStudio();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: `สวัสดีค่ะ! น้องผู้ช่วย ${data.profile.studioName} ยินดีให้บริการ 🌙✨ ถามได้ทุกเรื่องเกี่ยวกับเว็บนี้เลยนะคะ เช่น ราคาแพ็กเกจ ระยะเวลาทำ สิทธิ์แก้ไข การใช้ AI ชำระเงิน หรือวิธีเช็กสถานะงานค่ะ`,
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (settings.mascotSize === 'hidden') return null;

  const sizeClass =
    settings.mascotSize === 'S'
      ? 'h-12 w-12'
      : settings.mascotSize === 'L'
        ? 'h-20 w-20'
        : 'h-16 w-16';

  const generateReply = (q: string): string => {
    const text = q.toLowerCase();
    const sp = data.profile.startingPrices;
    const pay = data.profile.paymentConfig;

    if (text.includes('ราคา') || text.includes('เท่าไหร่') || text.includes('กี่บาท') || text.includes('แพ็กเกจ')) {
      return (
        `เรตราคาของ ${data.profile.studioName} ค่ะ 🎵\n` +
        `• เฉพาะเพลง (ไม่มีวิดีโอ): เริ่มต้น ฿${sp.music_only.toLocaleString()} (Short 30–60 วิ) / เพลงเต็ม 2–5 นาที เริ่ม ฿990–฿1,490\n` +
        `• เพลง + วิดีโอเพลง (มีวิดีโอ): เพิ่มเพียง +฿300 (Short) / +฿500 (เพลงเต็ม) เริ่มต้น ฿${sp.music_and_video.toLocaleString()}\n` +
        `• เฉพาะวิดีโอเพลง (มีเพลงมาแล้ว): เริ่มต้น ฿${sp.video_only.toLocaleString()}\n` +
        `กดเลือกหมวดหมู่ในเมนู "สั่งทำ & ชำระเงิน" ระบบจะคำนวณยอดโอนให้อัตโนมัติเลยค่ะ`
      );
    }

    if (text.includes('กี่วัน') || text.includes('นาน') || text.includes('เวลา') || text.includes('ส่งงาน')) {
      return (
        `ระยะเวลาการทำงานค่ะ ⏳\n` +
        `1. หลังยืนยันชำระเต็มจำนวน ส่งดราฟต์เนื้อเพลง/Storyboard ให้ตรวจใน 1–3 วัน (ติดต่อกลับสรุปบรีฟใน 3–5 วัน)\n` +
        `2. เมื่อลูกค้ากดยืนยันเนื้อเพลง/Storyboard แล้ว ผลิตและส่งมอบงานใน 3–7 วันทำการ (เพลง + วิดีโอ 5–10 วันทำการ)\n` +
        `✅ รวมระยะเวลาทั้งหมด ลูกค้าจะได้รับงานสมบูรณ์ภายใน 15–20 วันทำการค่ะ`
      );
    }

    if (text.includes('แก้') || text.includes('ปรับ') || text.includes('กี่ครั้ง')) {
      return (
        `สิทธิ์การแก้ไขงานค่ะ ✏️\n` +
        `• แก้เนื้อเพลงฟรี 2 ครั้ง (เลือกแบบที่ 1 / แก้ครั้งที่ 1 / แก้ครั้งที่ 2 ได้ก่อนผลิตเสียง)\n` +
        `• แก้วิดีโอ/ซับไตเติ้ลฟรี 1 ครั้ง\n` +
        `• หากแก้เกิน (ไม่เกิน 5 จุด) คิดเพิ่ม ฿300/ครั้ง หรือเปลี่ยนแนว/แต่งเนื้อใหม่ทั้งหมดหลังผลิตเสียงแล้ว คิดเพิ่ม ฿500 (โอนแนบสลิปในหน้าเช็กสถานะงานได้เลยค่ะ)`
      );
    }

    if (text.includes('ai') || text.includes('เอไอ') || text.includes('ธรรมชาติ')) {
      return (
        `ใช่ค่ะ สตูดิโอใช้เครื่องมือ AI ระดับมืออาชีพช่วยสร้างดนตรี เสียงร้อง และภาพประกอบการ์ตูน 🤖✨\n` +
        `ผสานกับการแต่ง/เกลาเนื้อเพลงภาษาไทยจริง การคัดเทคเสียงร้อง มิกซ์เสียง และตัดต่อซับคาราโอเกะโดยทีมครีเอทีฟ เพื่อให้ฟังสบายหู ธรรมชาติ และราคาจับต้องได้ค่ะ`
      );
    }

    if (text.includes('แอด') || text.includes('โฆษณา') || text.includes('พาณิชย์') || text.includes('ลิขสิทธิ์') || text.includes('youtube') || text.includes('tiktok')) {
      return (
        `สิทธิ์การใช้งาน & ข้อควรระวังยิงแอดค่ะ 🛡️\n` +
        `• ใช้ส่วนตัว/ของขวัญ/โพสต์โซเชียลทั่วไปได้ฟรี\n` +
        `• ใช้เชิงพาณิชย์/ยิงแอดได้ แต่ระบบ Content ID ของ TikTok / Facebook / IG / YouTube ทำงานแยกกัน แนะนำให้ติ๊ก "เปิดเผยการใช้ AI (AI-generated content)" หากแพลตฟอร์มมีช่องให้ระบุ และเก็บใบเสร็จรับเงินไว้เผื่อยื่นอุทธรณ์ค่ะ`
      );
    }

    if (text.includes('ชำระ') || text.includes('โอน') || text.includes('จ่าย') || text.includes('สลิป') || text.includes('qr') || text.includes('มัดจำ')) {
      return (
        `การชำระเงินค่ะ 💳\n` +
        `• ชำระเต็มจำนวนก่อนเริ่มรับออเดอร์ (ไม่มีระบบมัดจำ)\n` +
        `• โอนผ่าน ${pay.bankName} เลขบัญชี ${pay.accountNumber} (${pay.accountName}) หรือสแกน QR Code ในหน้าสั่งทำ (มีทั้ง QR ระบุยอดตรง และ QR แบบไม่ระบุจำนวนเงิน)\n` +
        `• แนบสลิปแล้วออกใบเสร็จรับเงินพร้อมสลิปให้ทุกออเดอร์ค่ะ`
      );
    }

    if (text.includes('สถานะ') || text.includes('เช็ก') || text.includes('ติดตาม') || text.includes('ดาวน์โหลด') || text.includes('เซฟ')) {
      return (
        `วิธีเช็กสถานะงานค่ะ 🔍\n` +
        `• นำรหัสออเดอร์ (เช่น DS-2026-002) หรือลิงก์ส่วนตัวไปเปิดในเมนู "เช็กสถานะงาน"\n` +
        `• ขณะตรวจดราฟต์จะเปิดดูได้อย่างเดียว (ล็อกการดาวน์โหลดชั่วคราว) เมื่อลูกค้ายืนยันและแอดมินกดอนุมัติส่งมอบต้นฉบับ ระบบจะปลดล็อกให้ดาวน์โหลดไฟล์ MP3/WAV/Full HD 1080p และพิมพ์ใบเสร็จได้ทันทีค่ะ`
      );
    }

    if (text.includes('รูป') || text.includes('การ์ตูน') || text.includes('ความลับ') || text.includes('ส่วนตัว')) {
      return (
        `ลูกค้าสามารถอัปโหลดรูปตัวเองที่เห็นหน้าชัดเจนเพื่อใช้เป็นต้นแบบตัวละครการ์ตูนได้ในหน้าฟอร์มสั่งทำค่ะ 🔒\n` +
        `รูปภาพและข้อมูลส่วนตัวของลูกค้าจะถูกเก็บเป็นความลับ เห็นได้เฉพาะแอดมินหลังบ้านเท่านั้น ไม่เปิดเผยในสาธารณะค่ะ`
      );
    }

    if (text.includes('ติดต่อ') || text.includes('ไลน์') || text.includes('line') || text.includes('โทร') || text.includes('แอดมิน')) {
      const chList = data.profile.contactChannels
        .map((c) => `• ${c.platform}: ${c.value}`)
        .join('\n');
      return `ช่องทางการติดต่อ ${data.profile.studioName} ค่ะ 📞\n${chList}`;
    }

    if (text.includes('หมวด') || text.includes('รับทำอะไร') || text.includes('แนวเพลง')) {
      const cats = Object.values(CATEGORY_META)
        .map((c) => `• ${c.label}`)
        .join('\n');
      return `เรารับทำเพลงและวิดีโอเพลง 5 หมวดหลักค่ะ 🎶\n${cats}\nความยาวเพลงปกติ 2–5 นาทีตามเนื้อหาเรื่องราว (แนะนำไม่ระบุตายตัว) หรือแบบ Short 30–60 วิก็ได้ค่ะ`;
    }

    if (text.includes('ไฟล์') || text.includes('ขนาด') || text.includes('ซับ')) {
      return (
        `ไฟล์ที่จะได้รับค่ะ 📁\n` +
        `• เฉพาะเพลง: ไฟล์เสียง MP3 + WAV คุณภาพสูง + เนื้อเพลง\n` +
        `• มีวิดีโอเพลง: วิดีโอสูงสุด 1080p HD เลือกได้ทั้ง 9:16 แนวตั้ง (TikTok/Reels/Shorts) หรือ 16:9 แนวนอน (YouTube) และเลือกได้ว่าจะใส่ซับไตเติ้ลหรือไม่ใส่ค่ะ`
      );
    }

    return (
      `ขอบคุณที่สอบถามนะคะ 🌙✨ ลองกดเลือกหัวข้อคำถามด้านล่าง หรือพิมพ์คำสำคัญ เช่น "ราคา", "กี่วัน", "แก้ไข", "AI", "ยิงแอด", "ชำระเงิน", "เช็กสถานะ", "ไฟล์ที่ได้" หรือ "ช่องทางติดต่อ" ได้เลยค่ะ`
    );
  };

  const handleSend = (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q) return;
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, sender: 'user', text: q };
    const botMsg: ChatMsg = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: generateReply(q),
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textToSend) setInput('');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-6 sm:right-6">
      {/* Interactive Chatbot Window */}
      {open && (
        <div className="mb-3 flex h-[470px] max-h-[75vh] w-[340px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border-2 border-purple-200 bg-white shadow-2xl sm:w-[370px]">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-sm font-bold leading-tight">
                  ผู้ช่วย Chatbot {data.profile.studioName}
                </div>
                <div className="text-[11px] text-purple-100">
                  ตอบคำถามเกี่ยวกับเว็บนี้ได้ครบทุกเรื่อง
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl p-1 text-white/80 hover:bg-white/20 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-purple-50/35 p-3.5 text-xs leading-relaxed">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 shadow-xs ${
                    m.sender === 'user'
                      ? 'rounded-br-sm bg-violet-600 text-white'
                      : 'rounded-bl-sm border border-purple-100 bg-white text-slate-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Question Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-purple-100 bg-white px-3 py-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="shrink-0 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-800 transition hover:bg-purple-100"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-100 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="พิมพ์คำถามเกี่ยวกับเว็บนี้ได้เลย..."
              className="flex-1 rounded-xl border border-purple-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-violet-500 focus:bg-white"
            />
            <button
              type="submit"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-xs hover:opacity-95"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mascot Chatbot Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="ถาม Chatbot ผู้ช่วย Daily Studio"
        className="group relative flex items-center gap-2 rounded-full border-2 border-purple-300 bg-white/95 p-1.5 pr-3.5 shadow-xl shadow-purple-400/30 backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
      >
        <div className="animate-float-slow">
          {settings.mascotId === 'cloud_cat' && <CloudCatSvg className={sizeClass} />}
          {settings.mascotId === 'moon_rabbit' && <MoonRabbitSvg className={sizeClass} />}
          {settings.mascotId === 'lantern_snail' && <LanternSnailSvg className={sizeClass} />}
        </div>
        <div className="hidden text-left sm:block">
          <div className="flex items-center gap-1 font-display text-xs font-extrabold text-indigo-950">
            <MessageCircle className="h-3.5 w-3.5 text-purple-600" />
            <span>ถาม Chatbot</span>
          </div>
          <div className="text-[10px] font-semibold text-purple-600">ตอบครบทุกเรื่อง!</div>
        </div>
      </button>
    </div>
  );
}
