import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Baby,
  BookOpen,
  Bot,
  CheckCircle2,
  Clapperboard,
  Copy,
  CreditCard,
  ExternalLink,
  Film,
  Globe,
  Headphones,
  Heart,
  HelpCircle,
  ImagePlus,
  Layers,
  Mail,
  Megaphone,
  MessageCircle,
  Moon,
  Music,
  Phone,
  Play,
  QrCode,
  Radio,
  Search,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
  Square,
  Tv,
  X,
} from 'lucide-react';
import { useStudio } from '../store/studioStore';
import {
  CATEGORY_META,
  getDurationTierMeta,
  JOB_TYPE_META,
  MOOD_OPTIONS,
  MUSIC_GENRE_OPTIONS,
  OCCASION_OPTIONS,
  PORTFOLIO_STYLE_GROUPS,
  USAGE_RIGHTS_OPTIONS,
  VOCAL_STYLE_OPTIONS,
} from '../data/seed';
import { ContentCategory, DurationTier, JobType } from '../types';
import { playPreviewAudio, stopPreviewAudio } from '../utils/audioPreview';
import { readImageAsDataUrl } from '../utils/imageUpload';
import { useTheme } from '../context/ThemeContext';
import { ClientOrderTracker } from './ClientOrderTracker';
import { InfoModalType, StudioModals } from './StudioModals';
import {
  ButterflyDoodle,
  CrescentMoonDoodle,
  FlowerDoodle,
  MusicNoteDoodle,
  SaturnDoodle,
  SparkleDoodle,
} from './DoodleDecorations';

const CATEGORY_ICONS: Record<ContentCategory, React.ReactNode> = {
  love_family: <Heart className="h-5 w-5" />,
  kids_learning: <Baby className="h-5 w-5" />,
  lullaby: <Moon className="h-5 w-5" />,
  story_song: <BookOpen className="h-5 w-5" />,
  brand_jingle: <Megaphone className="h-5 w-5" />,
};

const JOB_TYPE_ICONS: Record<JobType, React.ReactNode> = {
  music_only: <Music className="h-6 w-6" />,
  video_only: <Clapperboard className="h-6 w-6" />,
  music_and_video: <Layers className="h-6 w-6" />,
};

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

interface StorefrontViewProps {
  externalCategory?: ContentCategory | null;
}

export function StorefrontView({ externalCategory }: StorefrontViewProps) {
  const { data, createOrder, addFeedback } = useStudio();
  const { settings, activeTheme } = useTheme();

  // 3-tier Info Modal state
  const [activeInfoModal, setActiveInfoModal] = useState<InfoModalType>(null);

  // Portfolio filters & inline player
  const [selectedCategory, setSelectedCategory] = useState<ContentCategory | 'all'>('all');
  const [selectedJobFilter, setSelectedJobFilter] = useState<JobType | 'all'>('all');
  const [selectedStyleGroup, setSelectedStyleGroup] = useState<string>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [embeddedVideoId, setEmbeddedVideoId] = useState<string | null>(null);

  // Order form state (Guided Brief)
  const [jobType, setJobType] = useState<JobType>('music_and_video');
  const [category, setCategory] = useState<ContentCategory>('kids_learning');
  const [durationTier, setDurationTier] = useState<DurationTier>('full');
  const [durationPreference, setDurationPreference] = useState(
    'ตามเนื้อหาเรื่องราว 2–5 นาที (แนะนำ ไม่ระบุตายตัว)'
  );
  const [occasion, setOccasion] = useState<string>(OCCASION_OPTIONS[0]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>(['อบอุ่น']);
  const [tempo, setTempo] = useState<'ช้า' | 'กลาง' | 'เร็ว'>('กลาง');
  const [includeSubtitles, setIncludeSubtitles] = useState<boolean>(true);
  const [allowPortfolio, setAllowPortfolio] = useState<boolean>(true);
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [deadline, setDeadline] = useState('');
  const [subCategory, setSubCategory] = useState(
    data.profile.customGiftThemes[0] || 'ทำเพลงเป็นของขวัญวันสำคัญต่างๆ (วันเกิด / ครบรอบ / แต่งงาน)'
  );
  const [musicGenre, setMusicGenre] = useState(MUSIC_GENRE_OPTIONS[0]);
  const [vocalStyle, setVocalStyle] = useState(VOCAL_STYLE_OPTIONS[0]);
  const [usageRights, setUsageRights] = useState(USAGE_RIGHTS_OPTIONS[0]);
  const [moodAndStyle, setMoodAndStyle] = useState('');
  const [keyNames, setKeyNames] = useState('');
  const [keyPhrases, setKeyPhrases] = useState('');
  const [avoidNotes, setAvoidNotes] = useState('');
  const [visualDirection, setVisualDirection] = useState('');
  const [useSelfPhotoForCartoon, setUseSelfPhotoForCartoon] = useState(false);
  const [cartoonRefPhotoUrl, setCartoonRefPhotoUrl] = useState('');
  const [videoSize, setVideoSize] = useState('9:16 แนวตั้ง (TikTok / Reels / Shorts)');
  const [deliveryChannel, setDeliveryChannel] = useState('LINE (ส่งลิงก์/ไฟล์ทางไลน์)');
  const [brief, setBrief] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [paymentSlipUrl, setPaymentSlipUrl] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [slipError, setSlipError] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);
  const [submittedWithSlip, setSubmittedWithSlip] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Private Feedback Form state (visible to admin only)
  const [fbName, setFbName] = useState('');
  const [fbTopic, setFbTopic] = useState('ข้อเสนอแนะปรับปรุงหน้าเว็บ');
  const [fbMessage, setFbMessage] = useState('');
  const [fbSubmitted, setFbSubmitted] = useState(false);

  const calculatedRate = data.profile.categoryRates[category][jobType][durationTier];
  const exactAmountQrUrl =
    data.profile.paymentConfig.qrCodesByAmount?.[String(calculatedRate)] || '';
  const activeQrUrl = exactAmountQrUrl || data.profile.paymentConfig.qrCodeUrl;

  // Tracker state (reads ?track=DS-2026-xxx from private client link automatically!)
  const [trackingQuery, setTrackingQuery] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('track') || 'DS-2026-002';
  });

  const toggleMood = (mood: string) => {
    setSelectedMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  useEffect(() => {
    if (externalCategory) {
      setSelectedCategory(externalCategory);
    }
  }, [externalCategory]);

  useEffect(() => {
    return () => stopPreviewAudio();
  }, []);

  const handleSelectPackage = (type: JobType, cat?: ContentCategory) => {
    setJobType(type);
    if (cat) setCategory(cat);
    document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTogglePlay = (id: string, preset: 'kids' | 'lullaby' | 'love' | 'story' | 'brand') => {
    if (playingId === id) {
      stopPreviewAudio();
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    playPreviewAudio(preset, () => setPlayingId(null));
  };

  const filteredPortfolio = data.portfolio.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (selectedJobFilter !== 'all' && item.jobType !== selectedJobFilter) return false;
    if (selectedStyleGroup !== 'all' && item.styleGroup !== selectedStyleGroup) return false;
    return true;
  });

  const handleUploadCartoonPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 850);
      setCartoonRefPhotoUrl(dataUrl);
    } catch {
      // ignore
    }
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbMessage.trim()) return;
    addFeedback({
      senderName: fbName.trim() || 'ผู้เยี่ยมชมเว็บไซต์',
      topic: fbTopic,
      message: fbMessage.trim(),
    });
    setFbName('');
    setFbMessage('');
    setFbSubmitted(true);
    setTimeout(() => setFbSubmitted(false), 4500);
  };

  const handleUploadSlip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setSlipError(null);
      const dataUrl = await readImageAsDataUrl(file, 900);
      setPaymentSlipUrl(dataUrl);
      setPaidAmount(String(calculatedRate));
    } catch {
      setSlipError('ไม่สามารถอ่านไฟล์สลิปได้ กรุณาลองเลือกไฟล์รูปภาพใหม่');
    }
  };

  const handleCopyAccount = () => {
    navigator.clipboard?.writeText(data.profile.paymentConfig.accountNumber);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleCopyAmount = () => {
    navigator.clipboard?.writeText(String(calculatedRate));
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2000);
  };

  const isValidPublicReference = (raw: string): boolean => {
    const val = raw.trim();
    if (!val) return false;
    // If it looks like a URL, enforce public music/video platforms only
    if (/^https?:\/\//i.test(val) || /^www\./i.test(val)) {
      const allowedHosts = [
        'youtube.com',
        'youtu.be',
        'music.youtube.com',
        'open.spotify.com',
        'spotify.com',
        'tiktok.com',
        'vm.tiktok.com',
        'vt.tiktok.com',
        'music.apple.com',
        'soundcloud.com',
        'joox.com',
        'facebook.com',
        'fb.watch',
        'instagram.com',
      ];
      try {
        const parsed = new URL(val.startsWith('http') ? val : `https://${val}`);
        const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
        return allowedHosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
      } catch {
        return false;
      }
    }
    // Otherwise it's a song name / artist text (at least 2 chars)
    return val.length >= 2;
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !clientName.trim() || !clientContact.trim() || !brief.trim()) return;

    if (!isValidPublicReference(referenceUrl)) {
      setReferenceError(
        'กรุณาระบุชื่อเพลงที่อยากได้ หรือใส่ลิงก์เพลงจากแพลตฟอร์มสาธารณะเท่านั้น (เช่น YouTube, Spotify, TikTok, Apple Music, SoundCloud)'
      );
      return;
    }
    setReferenceError(null);

    const hasSlip = Boolean(paymentSlipUrl);
    const created = createOrder({
      title: title.trim(),
      clientName: clientName.trim(),
      clientContact: clientContact.trim(),
      jobType,
      category,
      durationTier,
      durationPreference,
      occasion,
      moods: selectedMoods,
      tempo,
      includeSubtitles,
      allowPortfolio,
      budget: calculatedRate,
      deadline: deadline || new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
      subCategory: category === 'love_family' ? subCategory : undefined,
      musicGenre,
      vocalStyle: jobType === 'video_only' ? 'ใช้ไฟล์เสียงร้องจากเพลงของลูกค้า' : vocalStyle,
      usageRights,
      moodAndStyle: [
        `โอกาส: ${occasion}`,
        selectedMoods.length > 0 ? `อารมณ์: ${selectedMoods.join(', ')}` : '',
        `จังหวะ: ${tempo}`,
        moodAndStyle.trim(),
      ]
        .filter(Boolean)
        .join(' • '),
      videoSize: jobType === 'music_only' ? 'เฉพาะไฟล์เสียง (ไม่มีวิดีโอ)' : videoSize,
      deliveryChannel,
      brief: brief.trim(),
      keyNames: keyNames.trim() || undefined,
      keyPhrases: keyPhrases.trim() || undefined,
      avoidNotes: avoidNotes.trim() || undefined,
      visualDirection: visualDirection.trim() || undefined,
      useSelfPhotoForCartoon,
      cartoonRefPhotoUrl: useSelfPhotoForCartoon ? cartoonRefPhotoUrl || undefined : undefined,
      referenceUrl: referenceUrl.trim(),
      paymentSlipUrl: paymentSlipUrl || undefined,
      paidAmount: hasSlip ? Number(paidAmount || calculatedRate) || calculatedRate : undefined,
      paidAt: hasSlip ? new Date().toLocaleString('th-TH') : undefined,
    });

    setSubmittedOrderId(created.id);
    setSubmittedWithSlip(hasSlip);
    setTrackingQuery(created.id);
    setTitle('');
    setBrief('');
    setKeyNames('');
    setKeyPhrases('');
    setAvoidNotes('');
    setVisualDirection('');
    setUseSelfPhotoForCartoon(false);
    setCartoonRefPhotoUrl('');
    setMoodAndStyle('');
    setReferenceUrl('');
    setPaymentSlipUrl('');
    setPaidAmount('');
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="pb-20">
      {/* HERO COVER SECTION WITH MASCOT ILLUSTRATION */}
      <section className="relative overflow-hidden border-b border-purple-200/70 bg-gradient-to-b from-purple-100/70 via-pink-50/50 to-transparent pt-10 pb-16 sm:pt-14 sm:pb-20">
        {/* Hand-drawn pastel sky doodles */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-purple-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-pink-200/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-amber-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="text-center lg:col-span-7 lg:text-left">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-purple-700 shadow-sm sm:text-sm">
                <CrescentMoonDoodle className="h-4 w-4" />
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>{data.profile.queueStatus}</span>
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-indigo-950 sm:text-5xl sm:leading-[1.16]">
                <span
                  className={`bg-gradient-to-r ${activeTheme.accentGradient} bg-clip-text text-transparent`}
                >
                  {settings.customHeroTitle}
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                {data.profile.tagline} — เลือกสั่งได้ทั้ง{' '}
                <strong className="font-semibold text-indigo-950">เฉพาะเพลง (ไม่มีวิดีโอ)</strong>,{' '}
                <strong className="font-semibold text-indigo-950">เพลง + วิดีโอเพลง</strong> หรือ{' '}
                <strong className="font-semibold text-indigo-950">เฉพาะวิดีโอเพลง (Lyric / AI MV)</strong>
              </p>

              <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-purple-200/80 bg-white/85 px-3.5 py-2 text-xs font-semibold text-purple-800 shadow-xs lg:justify-start">
                <Bot className="h-4 w-4 text-violet-600" />
                <span>
                  ผลิตงานโดยใช้เครื่องมือ AI ช่วยสร้างดนตรี/เสียงร้อง/ภาพประกอบ ผสานการแต่งเนื้อเพลง ตัดต่อ และคุมคุณภาพโดยทีม Daily Studio
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition hover:-translate-y-0.5 hover:shadow-xl sm:text-base"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>เริ่มสั่งทำเพลง / วิดีโอ</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center gap-2 rounded-2xl border border-purple-200 bg-white/95 px-6 py-3.5 text-sm font-semibold text-indigo-900 shadow-sm transition hover:border-purple-400 hover:bg-purple-50/50 sm:text-base"
                >
                  <Headphones className="h-4 w-4 text-purple-600" />
                  <span>ฟังตัวอย่างผลงาน</span>
                </button>
              </div>
            </div>

            {/* Right Featured Mascot Cover Card */}
            <div className="relative mx-auto w-full max-w-md lg:col-span-5">
              {/* Floating hand-drawn cartoon motifs around the cover */}
              <SaturnDoodle className="animate-float-slow pointer-events-none absolute -left-8 -top-6 z-20 h-20 w-24 -rotate-12 drop-shadow-md sm:-left-10" />
              <CrescentMoonDoodle className="animate-float-delayed pointer-events-none absolute -right-5 -top-6 z-20 h-14 w-14 rotate-6 drop-shadow-md" />
              <ButterflyDoodle className="animate-float-slow pointer-events-none absolute -left-6 bottom-12 z-20 h-11 w-11 -rotate-12 drop-shadow-sm" />
              <MusicNoteDoodle className="animate-float-delayed pointer-events-none absolute -right-4 bottom-20 z-20 h-10 w-10 rotate-12 drop-shadow-sm" />
              <SparkleDoodle className="animate-twinkle pointer-events-none absolute right-10 -bottom-4 z-20 h-7 w-7" />
              <FlowerDoodle className="pointer-events-none absolute left-10 -bottom-4 z-20 h-8 w-8" />

              {/* Storybook Polaroid Frame */}
              <div className="relative rounded-[2.2rem] border-2 border-purple-200/90 bg-white/95 p-3 shadow-2xl shadow-purple-400/20">
                <div className="relative overflow-hidden rounded-[1.7rem] border border-purple-100 bg-gradient-to-b from-purple-50 to-pink-50">
                  <img
                    src="./mascot-cover.jpg"
                    alt="Daily Studio (Music & Kids Animation) Cover"
                    className="aspect-square w-full object-cover"
                  />
                  {/* Soft bottom label pill */}
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl border border-purple-200/80 bg-white/90 px-3.5 py-2 backdrop-blur-md">
                    <div>
                      <div className="font-display text-xs font-bold text-indigo-950 sm:text-sm">
                        {data.profile.studioName}
                      </div>
                      <div className="text-[11px] font-medium text-purple-600">
                        Music &amp; Kids Animation
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-2.5 py-1 text-[10px] font-bold text-white">
                      <Sparkles className="h-3 w-3" />
                      รับทำเพลง &amp; การ์ตูน
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3 FLEXIBLE JOB TYPE CARDS */}
          <div id="services" className="mt-14 grid gap-5 md:grid-cols-3">
            {(['music_only', 'video_only', 'music_and_video'] as JobType[]).map((type) => {
              const meta = JOB_TYPE_META[type];
              const price = data.profile.startingPrices[type];
              const isPopular = type === 'music_and_video';
              return (
                <div
                  key={type}
                  className={`group relative flex flex-col justify-between rounded-3xl border bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${
                    isPopular
                      ? 'border-teal-300 shadow-lg shadow-teal-500/10 ring-1 ring-teal-200'
                      : 'border-slate-200/90 shadow-sm'
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3 right-5 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 px-3 py-1 text-xs font-bold text-white shadow">
                      คุ้มที่สุด • ยอดนิยม
                    </span>
                  )}
                  <div>
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${meta.gradient} text-white shadow-md`}
                    >
                      {JOB_TYPE_ICONS[type]}
                    </div>
                    <h3 className="font-display mt-4 text-xl font-bold text-slate-900">
                      {meta.label}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {meta.description}
                    </p>
                    <ul className="mt-3.5 space-y-1.5">
                      {meta.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2 text-xs text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-end justify-between border-t border-slate-100 pt-4">
                    <div>
                      <div className="text-xs font-semibold text-slate-500">เริ่มต้นเพียง</div>
                      <div className="font-display text-3xl font-extrabold text-indigo-950">
                        ฿{price.toLocaleString()}
                        <span className="ml-1 text-xs font-semibold text-slate-500">บาท</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectPackage(type)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-600"
                    >
                      <span>เลือกบริการนี้</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 5 MUSIC CATEGORIES STRIP */}
          <div className="mt-10 rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                หมวดหมู่เพลงและวิดีโอเพลงที่รับทำ (5 สไตล์หลัก)
              </h2>
              <span className="text-xs text-slate-500">คลิกหมวดหมู่เพื่อดูตัวอย่างงาน</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(Object.keys(CATEGORY_META) as ContentCategory[]).map((cat) => {
                const meta = CATEGORY_META[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="group flex flex-col items-start rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-left transition hover:border-violet-300 hover:bg-violet-50/50"
                  >
                    <div className="flex items-center gap-2 text-slate-800 group-hover:text-violet-700">
                      <span className={`h-2.5 w-2.5 rounded-full ${meta.dotColor}`} />
                      {CATEGORY_ICONS[cat]}
                      <span className="font-display text-sm font-bold">{meta.shortLabel}</span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {meta.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TRANSPARENT AI + HUMAN WORKFLOW BANNER */}
          <div
            id="ai-workflow"
            className="mt-6 rounded-3xl border border-purple-200/90 bg-gradient-to-r from-violet-50 via-white to-pink-50 p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-sm">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-indigo-950 sm:text-lg">
                    การทำงานด้วยเครื่องมือ AI ผสานทีมครีเอทีฟ (AI-Assisted Production)
                  </h2>
                  <p className="text-xs text-slate-600">
                    โปร่งใส ชัดเจน — เราใช้เทคโนโลยี AI ช่วยสร้างสรรค์ร่วมกับการดูแลโดยคนจริงทุกขั้นตอน เพื่อให้ได้งานสวย ราคาจับต้องได้ และตรงใจที่สุด
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-purple-100 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-violet-700">
                  <Bot className="h-4 w-4" />
                  <span>1. เครื่องมือ AI ช่วยสร้างดนตรี &amp; ภาพ</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  ใช้ AI Music ระดับมืออาชีพช่วยสร้างโครงสร้างดนตรี ทำนอง และเสียงร้องตามแนวเพลงที่เลือก พร้อม AI Visual สร้างภาพประกอบการ์ตูนน่ารักสำหรับวิดีโอเพลง
                </p>
              </div>
              <div className="rounded-2xl border border-pink-100 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-fuchsia-700">
                  <Sliders className="h-4 w-4" />
                  <span>2. ทีมงานแต่งเนื้อ คุมโทน &amp; ตัดต่อ</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  ติดต่อกลับบรีฟเรื่องราวจริงกับคุณ (ใน 3–5 วัน) แต่งและเกลาเนื้อเพลงภาษาไทยให้สัมผัสไพเราะ คัดเทคที่ดีที่สุด มิกซ์เสียง และตัดต่อซับคาราโอเกะให้ตรงจังหวะ
                </p>
              </div>
              <div className="rounded-2xl border border-teal-100 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-700">
                  <ShieldCheck className="h-4 w-4" />
                  <span>3. ส่งมอบครบ + แก้ไขตามบรีฟ 1 ครั้ง</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  รับไฟล์เพลง MP3/WAV คุณภาพสูง + เนื้อเพลง (และไฟล์วิดีโอเพลง Full HD สำหรับแพ็กเกจมีวิดีโอ) ส่งงานภายใน 10 วันหลังบรีฟ พร้อมสิทธิ์แก้ไข 1 ครั้งตามบรีฟ
                </p>
              </div>
            </div>
          </div>

          {/* 3-TIER PRIORITY CARDS (Large / Medium / Mini Popups) */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setActiveInfoModal('terms_large')}
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-rose-200 bg-rose-50/80 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  สำคัญมาก • ป๊อปอัปใหญ่
                </span>
                <div className="font-display mt-1.5 text-sm font-bold text-rose-950">
                  เงื่อนไข สิทธิ์การใช้งาน &amp; ข้อควรระวังยิงแอด
                </div>
              </div>
              <ShieldCheck className="h-6 w-6 shrink-0 text-rose-500" />
            </button>

            <button
              type="button"
              onClick={() => setActiveInfoModal('faq_medium')}
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-purple-200 bg-purple-50/80 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <span className="rounded-full bg-purple-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  สำคัญปานกลาง • ป๊อปอัปกลาง
                </span>
                <div className="font-display mt-1.5 text-sm font-bold text-indigo-950">
                  คำถามที่พบบ่อย (เวลาส่งงาน / แก้ไข / ไฟล์ที่ได้)
                </div>
              </div>
              <HelpCircle className="h-6 w-6 shrink-0 text-purple-600" />
            </button>

            <button
              type="button"
              onClick={() => setActiveInfoModal('tip_mini')}
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50/80 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  เกร็ดน่ารัก • มินิป๊อปอัป
                </span>
                <div className="font-display mt-1.5 text-sm font-bold text-amber-950">
                  เคล็ดลับสั่งทำเพลงให้ลงตัว (2–5 นาที)
                </div>
              </div>
              <Sparkles className="h-6 w-6 shrink-0 text-amber-500" />
            </button>
          </div>
        </div>
      </section>

      {/* 5-STEP HOW IT WORKS SECTION (CLICKABLE STEPS) */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="storybook-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="flex items-center gap-3">
              <img
                src="./mascot-cover.jpg"
                alt="Daily Studio"
                className="h-12 w-12 rounded-2xl border-2 border-purple-300 object-cover object-top shadow-sm"
              />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
                  How It Works • กดแต่ละขั้นเพื่อไปทำรายการได้ทันที
                </span>
                <h2 className="font-display mt-0.5 text-2xl font-bold text-indigo-950 sm:text-3xl">
                  ขั้นตอนการสั่งทำเพลง &amp; วิดีโอเพลง (5 ขั้นตอนง่ายๆ)
                </h2>
              </div>
            </div>
            <span className="text-xs font-semibold text-purple-700">
              แก้เนื้อเพลงฟรี 2 ครั้ง • แก้วิดีโอ/ซับไตเติ้ลฟรี 1 ครั้ง • ออกใบเสร็จแนบสลิปทุกออเดอร์
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-5">
            {[
              {
                step: '01',
                title: 'เลือกแพ็กเกจ & กรอกบรีฟ',
                desc: 'เลือกเฉพาะเพลง / เฉพาะวิดีโอ / ทั้งคู่ กรอกเรื่องราว คำสำคัญ และสไตล์ที่ต้องการ',
                cta: 'ไปหน้ากรอกบรีฟ →',
                color: 'from-violet-500 to-purple-600',
                onClick: () =>
                  document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth' }),
              },
              {
                step: '02',
                title: 'ชำระเต็มจำนวน & รับลิงก์ติดตาม',
                desc: 'สแกน QR ตามยอด แนบสลิป รับรหัสออเดอร์และลิงก์ส่วนตัวเช็กงานเรียลไทม์',
                cta: 'ไปส่วนชำระเงิน →',
                color: 'from-fuchsia-500 to-pink-500',
                onClick: () =>
                  document.getElementById('payment-section')?.scrollIntoView({ behavior: 'smooth' }),
              },
              {
                step: '03',
                title: 'ตรวจดราฟต์เนื้อ & Storyboard',
                desc: 'ส่งดราฟต์ใน 1–3 วัน แก้เนื้อฟรี 2 ครั้ง เลือกแบบที่ชอบแล้วกดยืนยันก่อนผลิต',
                cta: 'ไปหน้าเช็กสถานะ →',
                color: 'from-amber-400 to-orange-500',
                onClick: () =>
                  document.getElementById('tracker')?.scrollIntoView({ behavior: 'smooth' }),
              },
              {
                step: '04',
                title: 'ผลิตเพลง & ตัดต่อวิดีโอ',
                desc: 'สร้างดนตรี เสียงร้อง และภาพการ์ตูนด้วย AI ผสานมิกซ์เสียงและซับคาราโอเกะโดยทีมงาน',
                cta: 'ดูขั้นตอน AI →',
                color: 'from-teal-500 to-emerald-500',
                onClick: () =>
                  document.getElementById('ai-workflow')?.scrollIntoView({ behavior: 'smooth' }),
              },
              {
                step: '05',
                title: 'ส่งมอบไฟล์ + ใบเสร็จ',
                desc: 'รับไฟล์ MP3/WAV + 1080p HD (รวมเวลาทั้งหมด 15–20 วันทำการ) พร้อมใบเสร็จแนบสลิป',
                cta: 'ดูรายละเอียดไฟล์ →',
                color: 'from-sky-500 to-indigo-500',
                onClick: () => setActiveInfoModal('faq_medium'),
              },
            ].map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={s.onClick}
                className="group flex flex-col justify-between rounded-2xl border border-purple-100 bg-white/95 p-4 text-left shadow-xs transition hover:-translate-y-1 hover:border-purple-400 hover:shadow-md"
              >
                <div>
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${s.color} font-display text-xs font-extrabold text-white shadow-xs`}
                  >
                    {s.step}
                  </span>
                  <h3 className="font-display mt-3 text-sm font-bold text-indigo-950 group-hover:text-violet-700">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.desc}</p>
                </div>
                <span className="mt-3 text-[11px] font-bold text-purple-600 group-hover:underline">
                  {s.cta}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CREATOR CHANNELS SECTION */}
      <section id="channels" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="./mascot-cover.jpg"
              alt="Daily Studio"
              className="h-12 w-12 rounded-2xl border-2 border-purple-300 object-cover object-top shadow-sm"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600">
                <Radio className="h-4 w-4" />
                Our Official Channels
              </span>
              <h2 className="font-display mt-0.5 flex items-center gap-2 text-2xl font-bold text-indigo-950 sm:text-3xl">
                <span>ช่องผลงานของเราที่มีอยู่แล้ว</span>
                <SaturnDoodle className="h-8 w-10" />
              </h2>
            </div>
          </div>
          <p className="text-sm text-slate-500">
            สามารถเพิ่มหรือแก้ไขลิงก์ช่อง YouTube / TikTok / Spotify ได้จากระบบหลังบ้าน
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {data.channels.map((ch) => (
            <a
              key={ch.id}
              href={ch.url}
              target="_blank"
              rel="noreferrer"
              className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${ch.color}`}
              />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    <Tv className="h-3 w-3" />
                    {ch.platform}
                  </span>
                  <h3 className="font-display mt-2 text-lg font-bold text-slate-900 group-hover:text-violet-700">
                    {ch.name}
                  </h3>
                  <div className="text-xs font-medium text-slate-500">{ch.handle}</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2 text-slate-400 transition group-hover:bg-violet-50 group-hover:text-violet-600">
                  <ExternalLink className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{ch.description}</p>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                <Sparkles className="h-3.5 w-3.5" />
                {ch.highlight}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* PORTFOLIO SHOWCASE */}
      <section id="portfolio" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex items-center gap-3">
            <img
              src="./mascot-cover.jpg"
              alt="Daily Studio"
              className="h-12 w-12 rounded-2xl border-2 border-purple-300 object-cover object-top shadow-sm"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-fuchsia-600">
                <Film className="h-4 w-4" />
                Portfolio Showcase
              </span>
              <h2 className="font-display mt-0.5 flex items-center gap-2 text-2xl font-bold text-indigo-950 sm:text-3xl">
                <span>ตัวอย่างผลงานเพลง &amp; วิดีโอเพลง</span>
                <CrescentMoonDoodle className="h-7 w-7" />
              </h2>
            </div>
          </div>

          {/* Job type filter */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { value: 'all', label: 'ทุกประเภทงาน' },
                { value: 'music_only', label: 'เฉพาะเพลง' },
                { value: 'music_and_video', label: 'เพลง + วิดีโอเพลง' },
                { value: 'video_only', label: 'เฉพาะวิดีโอเพลง' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedJobFilter(opt.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedJobFilter === opt.value
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category filter pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === 'all'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-violet-50'
            }`}
          >
            ทุกหมวดหมู่ ({data.portfolio.length})
          </button>
          {(Object.keys(CATEGORY_META) as ContentCategory[]).map((cat) => {
            const count = data.portfolio.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-violet-50'
                }`}
              >
                {CATEGORY_META[cat].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Style group filter pills (แนวเพลงที่รับทำ) */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedStyleGroup('all')}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              selectedStyleGroup === 'all'
                ? 'bg-fuchsia-600 text-white'
                : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
            }`}
          >
            ทุกสไตล์อารมณ์
          </button>
          {PORTFOLIO_STYLE_GROUPS.map((sg) => (
            <button
              key={sg}
              type="button"
              onClick={() => setSelectedStyleGroup(sg)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                selectedStyleGroup === sg
                  ? 'bg-fuchsia-600 text-white'
                  : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
              }`}
            >
              {sg}
            </button>
          ))}
        </div>

        {/* Portfolio cards grid */}
        {filteredPortfolio.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            ยังไม่มีตัวอย่างผลงานในตัวกรองนี้ — ลองเลือกหมวดหมู่อื่น หรือเพิ่มผลงานใหม่ในระบบหลังบ้าน
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPortfolio.map((item) => {
              const isPlaying = playingId === item.id;
              const ytEmbed = getYouTubeEmbedUrl(item.mediaUrl);
              const showYt = embeddedVideoId === item.id && ytEmbed;
              const catMeta = CATEGORY_META[item.category];
              const jobMeta = JOB_TYPE_META[item.jobType];
              return (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Visual Cover or Inline Video Player */}
                  {item.videoUrl ? (
                    <div className="relative bg-black">
                      <video
                        src={item.videoUrl}
                        controls
                        className="h-48 w-full object-cover"
                      />
                    </div>
                  ) : showYt ? (
                    <div className="relative h-48 w-full bg-black">
                      <iframe
                        src={ytEmbed}
                        title={item.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div
                      className={`relative flex h-44 flex-col justify-between bg-gradient-to-br ${item.accentGradient} p-4 text-white`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                          {jobMeta.shortLabel}
                        </span>
                        <span className="rounded-full bg-white/25 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                          {item.duration}
                        </span>
                      </div>

                      <div className="flex items-end justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTogglePlay(item.id, item.previewPreset)}
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-md transition hover:scale-105"
                          >
                            {isPlaying ? (
                              <>
                                <Square className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                                <span>หยุดฟัง</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5 fill-violet-600 text-violet-600" />
                                <span>ฟังตัวอย่างเสียง</span>
                              </>
                            )}
                          </button>

                          {ytEmbed && (
                            <button
                              type="button"
                              onClick={() => setEmbeddedVideoId(item.id)}
                              className="inline-flex items-center gap-1 rounded-2xl bg-black/40 px-3 py-2 text-xs font-bold text-white backdrop-blur-sm hover:bg-black/60"
                            >
                              <Film className="h-3.5 w-3.5" />
                              <span>เล่นคลิปบนเว็บ</span>
                            </button>
                          )}
                        </div>

                        <div className="flex h-7 items-end gap-1">
                          <span
                            className={`w-1.5 rounded-full bg-white/90 ${
                              isPlaying ? 'h-full animate-eq-1' : 'h-2.5 opacity-60'
                            }`}
                          />
                          <span
                            className={`w-1.5 rounded-full bg-white/90 ${
                              isPlaying ? 'h-full animate-eq-2' : 'h-4 opacity-60'
                            }`}
                          />
                          <span
                            className={`w-1.5 rounded-full bg-white/90 ${
                              isPlaying ? 'h-full animate-eq-3' : 'h-3 opacity-60'
                            }`}
                          />
                          <span
                            className={`w-1.5 rounded-full bg-white/90 ${
                              isPlaying ? 'h-full animate-eq-4' : 'h-2 opacity-60'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Inline Audio Player if owner uploaded/attached audioUrl */}
                  {item.audioUrl && (
                    <div className="border-b border-purple-100 bg-purple-50/60 px-4 py-2.5">
                      <audio src={item.audioUrl} controls className="h-8 w-full" />
                    </div>
                  )}

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}
                        >
                          {catMeta.shortLabel}
                        </span>
                        {item.channelName && (
                          <span className="text-[11px] font-medium text-slate-400">
                            • {item.channelName}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display mt-2.5 text-lg font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>

                      {item.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                      <button
                        type="button"
                        onClick={() => handleSelectPackage(item.jobType, item.category)}
                        className="text-xs font-semibold text-violet-600 hover:text-violet-800"
                      >
                        สั่งทำสไตล์นี้ →
                      </button>
                      {item.mediaUrl && (
                        <a
                          href={item.mediaUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                        >
                          <span>ดูฉบับเต็ม</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ORDER BRIEF INTAKE FORM */}
      <section id="order-form" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-lg shadow-slate-200/50">
          <div className="grid lg:grid-cols-12">
            {/* Left info panel */}
            <div className="flex flex-col justify-between bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 p-7 text-white lg:col-span-4 lg:p-9">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  ส่งบรีฟสั่งงานออนไลน์
                </span>
                <h2 className="font-display mt-4 text-2xl font-bold leading-snug sm:text-3xl">
                  เล่าไอเดียของคุณ
                  <br />
                  ให้เราช่วยสร้างสรรค์
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  ส่งรายละเอียดงานได้เลย ระบบจะออกรหัสติดตามงานให้อัตโนมัติ และส่งเข้าคิวหลังบ้านสตูดิโอทันที
                </p>

                <div className="mt-7 space-y-3 text-sm">
                  <div className="rounded-2xl bg-white/10 p-3.5">
                    <div className="text-xs text-violet-200">ช่องทางติดต่อด่วน</div>
                    <div className="mt-1 font-semibold">LINE: {data.profile.lineId}</div>
                    <div className="text-xs text-slate-300">{data.profile.email}</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4">
                    <div className="text-xs font-bold text-amber-200">
                      ขั้นตอนการทำงาน &amp; ระยะเวลาส่งมอบ
                    </div>
                    <ol className="mt-2 space-y-2 text-xs leading-relaxed text-slate-200">
                      <li>
                        <strong className="text-white">1. ส่งบรีฟ &amp; แนบสลิปชำระเงิน</strong> — เลือกแพ็กเกจตามเรตและแนบสลิปการโอน
                      </li>
                      <li>
                        <strong className="text-amber-200">
                          2. ติดต่อกลับบรีฟรายละเอียดชัดเจนภายใน 3–5 วัน
                        </strong>{' '}
                        — หลังยืนยันการชำระเงิน ทีมงานจะทักสรุปบรีฟให้ชัดเจนก่อนเริ่มสร้างงาน
                      </li>
                      <li>
                        <strong className="text-teal-200">
                          3. ส่งมอบงานภายใน 10 วัน
                        </strong>{' '}
                        — นับหลังจากสรุปบรีฟรายละเอียดงานเรียบร้อยแล้ว
                      </li>
                      <li>
                        <strong className="text-pink-200">
                          4. แก้ไขงานได้ 1 ครั้ง ตามบรีฟ
                        </strong>{' '}
                        — ปรับแก้ให้ตรงตามรายละเอียดบรีฟที่ตกลงร่วมกัน
                      </li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="mt-8 text-xs text-slate-400">
                * สามารถแนบลิงก์เพลงหรือวิดีโอที่ชอบเป็นแนวทางได้
              </div>
            </div>

            {/* Right form */}
            <div className="p-6 sm:p-8 lg:col-span-8">
              {submittedOrderId && (
                <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                    <div className="flex-1">
                      <h3 className="font-display text-base font-bold text-emerald-900">
                        {submittedWithSlip
                          ? 'รับบรีฟและสลิปการโอนเงินเรียบร้อยแล้ว!'
                          : 'รับบรีฟออเดอร์เรียบร้อยแล้ว!'}
                      </h3>
                      <p className="mt-1 text-sm text-emerald-800">
                        รหัสติดตามงานของคุณคือ{' '}
                        <span className="rounded-lg bg-white px-2.5 py-0.5 font-mono font-bold text-emerald-900 shadow-xs">
                          {submittedOrderId}
                        </span>{' '}
                        {submittedWithSlip
                          ? '(ส่งสลิป + บรีฟเข้าหลังบ้านแล้ว เมื่อยืนยันการชำระเงิน ทีมงานจะติดต่อกลับบรีฟรายละเอียดชัดเจนก่อนสร้างงานภายใน 3–5 วัน และส่งงานหลังบรีฟภายใน 10 วัน • แก้ไขได้ 1 ครั้งตามบรีฟ)'
                          : '(ข้อมูลเข้าสู่ระบบหลังบ้านสตูดิโอเรียบร้อยแล้ว)'}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyCode(submittedOrderId)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-xs hover:bg-emerald-100"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>{copiedId ? 'คัดลอกแล้ว!' : 'คัดลอกรหัสงาน'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            document.getElementById('tracker')?.scrollIntoView({ behavior: 'smooth' })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <span>ดูสถานะงานนี้ทันที</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmitOrder} className="space-y-5">
                {/* 1. Job Type Selector */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-800">
                    1. เลือกประเภทงานที่ต้องการทำ *
                  </label>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {(['music_only', 'video_only', 'music_and_video'] as JobType[]).map((type) => {
                      const active = jobType === type;
                      const meta = JOB_TYPE_META[type];
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setJobType(type)}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? 'border-violet-600 bg-violet-50/70 ring-2 ring-violet-500/20'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="font-display text-sm font-bold text-slate-900">
                            {meta.label}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-violet-700">
                            <span>
                              ฿{data.profile.categoryRates[category][type][durationTier].toLocaleString()}
                            </span>
                            {type === 'music_and_video' && (
                              <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                                +฿
                                {(
                                  data.profile.categoryRates[category].music_and_video[durationTier] -
                                  data.profile.categoryRates[category].music_only[durationTier]
                                ).toLocaleString()}{' '}
                                เพิ่มวิดีโอ
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Category Selector */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-800">
                    2. เลือกหมวดหมู่เนื้อหา *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(CATEGORY_META) as ContentCategory[]).map((cat) => {
                      const active = category === cat;
                      const catPrice = data.profile.categoryRates[cat][jobType][durationTier];
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                          }`}
                        >
                          {CATEGORY_ICONS[cat]}
                          <span>{CATEGORY_META[cat].shortLabel}</span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                              active ? 'bg-white/20 text-amber-200' : 'bg-purple-50 text-purple-700'
                            }`}
                          >
                            ฿{catPrice.toLocaleString()}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Customizable Sub-themes for Love / Family / Gift / Life Story */}
                  {category === 'love_family' && (
                    <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5">
                      <label className="mb-2 block text-xs font-bold text-rose-800">
                        เลือกหัวข้อพิเศษ (ของขวัญวันสำคัญ / เรื่องเล่าในชีวิต / ความรู้สึก)
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {data.profile.customGiftThemes.map((theme) => {
                          const selected = subCategory === theme;
                          return (
                            <button
                              key={theme}
                              type="button"
                              onClick={() => setSubCategory(theme)}
                              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                                selected
                                  ? 'bg-rose-500 text-white shadow-xs'
                                  : 'bg-white text-rose-900 ring-1 ring-rose-200 hover:bg-rose-100/70'
                              }`}
                            >
                              {theme}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Duration Tier Selector */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-800">
                    3. เลือกความยาวแพ็กเกจ *
                  </label>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(['short', 'full'] as DurationTier[]).map((tier) => {
                      const active = durationTier === tier;
                      const tierPrice = data.profile.categoryRates[category][jobType][tier];
                      const tierMeta = getDurationTierMeta(category, tier);
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setDurationTier(tier)}
                          className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? 'border-fuchsia-500 bg-fuchsia-50/60 ring-2 ring-fuchsia-500/20'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <div className="font-display text-sm font-bold text-slate-900">
                              {tierMeta.label}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {tierMeta.description}
                            </div>
                          </div>
                          <div className="ml-3 shrink-0 font-display text-lg font-extrabold text-violet-700">
                            ฿{tierPrice.toLocaleString()}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3.5 Guided Brief Quick Selectors (Occasion, Moods, Tempo, Subtitles, Portfolio) */}
                <div className="space-y-4 rounded-2xl border border-purple-200/80 bg-purple-50/40 p-4">
                  <div className="font-display text-xs font-bold text-indigo-950 sm:text-sm">
                    ตัวช่วยบรีฟแบบคลิกง่าย (ไม่ต้องพิมพ์อธิบายยาวเองทั้งหมด!)
                  </div>

                  {/* Occasion Pills */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ใช้ในโอกาสไหน?
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {OCCASION_OPTIONS.map((occ) => (
                        <button
                          key={occ}
                          type="button"
                          onClick={() => setOccasion(occ)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            occasion === occ
                              ? 'bg-violet-600 text-white shadow-xs'
                              : 'bg-white text-slate-700 ring-1 ring-purple-200 hover:bg-purple-50'
                          }`}
                        >
                          {occ}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mood Pills (Multi-select) */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      อารมณ์เพลงที่ต้องการ (เลือกได้หลายอารมณ์)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {MOOD_OPTIONS.map((mood) => {
                        const active = selectedMoods.includes(mood);
                        return (
                          <button
                            key={mood}
                            type="button"
                            onClick={() => toggleMood(mood)}
                            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                              active
                                ? 'bg-fuchsia-500 text-white shadow-xs'
                                : 'bg-white text-slate-700 ring-1 ring-purple-200 hover:bg-pink-50'
                            }`}
                          >
                            {mood}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tempo + Subtitles + Portfolio Consent */}
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        ความเร็ว / จังหวะ
                      </label>
                      <div className="grid grid-cols-3 gap-1 rounded-xl bg-white p-1 ring-1 ring-purple-200">
                        {(['ช้า', 'กลาง', 'เร็ว'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTempo(t)}
                            className={`rounded-lg py-1.5 text-xs font-bold transition ${
                              tempo === t ? 'bg-slate-900 text-white' : 'text-slate-600'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        ซับไตเติ้ลในวิดีโอ
                      </label>
                      <div className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1 ring-1 ring-purple-200">
                        <button
                          type="button"
                          onClick={() => setIncludeSubtitles(true)}
                          className={`rounded-lg py-1.5 text-xs font-bold ${
                            includeSubtitles ? 'bg-violet-600 text-white' : 'text-slate-600'
                          }`}
                        >
                          ใส่ซับไตเติ้ล
                        </button>
                        <button
                          type="button"
                          onClick={() => setIncludeSubtitles(false)}
                          className={`rounded-lg py-1.5 text-xs font-bold ${
                            !includeSubtitles ? 'bg-slate-900 text-white' : 'text-slate-600'
                          }`}
                        >
                          ไม่ใส่ซับ
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        การเผยแพร่เป็นตัวอย่าง
                      </label>
                      <div className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1 ring-1 ring-purple-200">
                        <button
                          type="button"
                          onClick={() => setAllowPortfolio(true)}
                          className={`rounded-lg py-1.5 text-[11px] font-bold ${
                            allowPortfolio ? 'bg-emerald-600 text-white' : 'text-slate-600'
                          }`}
                        >
                          อนุญาต
                        </button>
                        <button
                          type="button"
                          onClick={() => setAllowPortfolio(false)}
                          className={`rounded-lg py-1.5 text-[11px] font-bold ${
                            !allowPortfolio ? 'bg-rose-600 text-white' : 'text-slate-600'
                          }`}
                        >
                          เก็บเป็นความลับ
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      ความยาวที่ต้องการ (เพลงและวิดีโอปกติ 2–5 นาที ตามเนื้อหาเรื่องราว)
                    </label>
                    <input
                      type="text"
                      value={durationPreference}
                      onChange={(e) => setDurationPreference(e.target.value)}
                      className="w-full rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                {/* 3. Details grid */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ชื่อโปรเจกต์ / ชื่องาน *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="เช่น เพลงสอนล้างมือน้องมีนา, เพลงวันครบรอบให้แฟน, วิดีโอนิทานเจ้ากระต่าย"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ชื่อผู้สั่งงาน *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="เช่น คุณพลอย"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ช่องทางติดต่อกลับ (LINE ID / เบอร์โทร / อีเมล) *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientContact}
                      onChange={(e) => setClientContact(e.target.value)}
                      placeholder="เช่น LINE: ploy.studio หรือ 08x-xxx-xxxx"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ราคาตามเรตที่กำหนด (คำนวณอัตโนมัติ)
                    </label>
                    <div className="flex items-center justify-between rounded-xl border border-purple-200 bg-purple-50/70 px-4 py-2.5">
                      <span className="text-xs font-semibold text-purple-800">
                        {CATEGORY_META[category].shortLabel} •{' '}
                        {getDurationTierMeta(category, durationTier).shortLabel}
                      </span>
                      <span className="font-display text-base font-extrabold text-violet-700">
                        ฿{calculatedRate.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      วันที่ต้องการรับงาน
                    </label>
                    <input
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ขนาดของวิดีโอที่ต้องการ {jobType === 'music_only' && '(สำหรับงานที่มีวิดีโอ)'}
                    </label>
                    <select
                      value={jobType === 'music_only' ? 'เฉพาะไฟล์เสียง (ไม่มีวิดีโอ)' : videoSize}
                      disabled={jobType === 'music_only'}
                      onChange={(e) => setVideoSize(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {jobType === 'music_only' ? (
                        <option value="เฉพาะไฟล์เสียง (ไม่มีวิดีโอ)">
                          เฉพาะไฟล์เสียง (ไม่มีวิดีโอ)
                        </option>
                      ) : (
                        <>
                          <option value="9:16 แนวตั้ง (TikTok / Reels / Shorts)">
                            9:16 แนวตั้ง (TikTok / Reels / Shorts)
                          </option>
                          <option value="16:9 แนวนอน (YouTube / ทีวี / พรีเซนต์)">
                            16:9 แนวนอน (YouTube / ทีวี / พรีเซนต์)
                          </option>
                          <option value="1:1 สี่เหลี่ยมจัตุรัส (Facebook / IG)">
                            1:1 สี่เหลี่ยมจัตุรัส (Facebook / IG)
                          </option>
                          <option value="ทั้งแนวนอน 16:9 และแนวตั้ง 9:16">
                            ทั้งแนวนอน 16:9 และแนวตั้ง 9:16
                          </option>
                          <option value="ขนาดพิเศษ (ระบุเพิ่มเติมในบรีฟ)">
                            ขนาดพิเศษ (ระบุเพิ่มเติมในบรีฟ)
                          </option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ช่องทางที่สะดวกให้ส่งมอบงาน *
                    </label>
                    <select
                      value={deliveryChannel}
                      onChange={(e) => setDeliveryChannel(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white"
                    >
                      <option value="LINE (ส่งลิงก์/ไฟล์ทางไลน์)">
                        LINE (ส่งลิงก์/ไฟล์ทางไลน์)
                      </option>
                      <option value="Google Drive (ส่งลิงก์ดาวน์โหลด)">
                        Google Drive (ส่งลิงก์ดาวน์โหลด)
                      </option>
                      <option value="Email (ส่งไฟล์ทางอีเมล)">
                        Email (ส่งไฟล์ทางอีเมล)
                      </option>
                      <option value="Facebook Messenger">
                        Facebook Messenger
                      </option>
                      <option value="รับลิงก์ในหน้าเช็กสถานะเว็บนี้">
                        รับลิงก์ในหน้าเช็กสถานะเว็บนี้
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      แนวเพลงที่ต้องการ *
                    </label>
                    <select
                      value={musicGenre}
                      onChange={(e) => setMusicGenre(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white"
                    >
                      {MUSIC_GENRE_OPTIONS.map((genre) => (
                        <option key={genre} value={genre}>
                          {genre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      สไตล์เสียงร้องที่ต้องการ {jobType === 'video_only' && '(สำหรับงานสร้างเพลง)'}
                    </label>
                    <select
                      value={
                        jobType === 'video_only'
                          ? 'ใช้ไฟล์เสียงร้องจากเพลงของลูกค้า'
                          : vocalStyle
                      }
                      disabled={jobType === 'video_only'}
                      onChange={(e) => setVocalStyle(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {jobType === 'video_only' ? (
                        <option value="ใช้ไฟล์เสียงร้องจากเพลงของลูกค้า">
                          ใช้ไฟล์เสียงร้องจากเพลงของลูกค้า
                        </option>
                      ) : (
                        VOCAL_STYLE_OPTIONS.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      รูปแบบการใช้งานเพลง / ลิขสิทธิ์
                    </label>
                    <select
                      value={usageRights}
                      onChange={(e) => setUsageRights(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white"
                    >
                      {USAGE_RIGHTS_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      อารมณ์เพลง / สไตล์ภาพกราฟิกที่ชอบ
                    </label>
                    <input
                      type="text"
                      value={moodAndStyle}
                      onChange={(e) => setMoodAndStyle(e.target.value)}
                      placeholder="เช่น สนุกสนานสดใส การ์ตูน 2D / อบอุ่นละมุน ซึ้งๆ"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/15"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ตัวอย่างเพลงที่อยากได้ (ระบุชื่อเพลง หรือ ลิงก์เพลงในแพลตฟอร์มสาธารณะเท่านั้น) *
                    </label>
                    <input
                      type="text"
                      required
                      value={referenceUrl}
                      onChange={(e) => {
                        setReferenceUrl(e.target.value);
                        setReferenceError(null);
                      }}
                      placeholder='เช่น ชื่อเพลง "คู่ชีวิต - Cocktail" หรือลิงก์ YouTube / Spotify / TikTok / Apple Music'
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/15"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      * รับเฉพาะการระบุชื่อเพลง หรือลิงก์จากแพลตฟอร์มสาธารณะ (YouTube, Spotify, TikTok, Apple Music, SoundCloud) เพื่อใช้เป็นแนวทางอ้างอิงเท่านั้น
                    </p>
                    {referenceError && (
                      <p className="mt-1 text-xs font-semibold text-rose-600">{referenceError}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ชื่อตัวละคร / ชื่อคนสำคัญ / ชื่อแบรนด์ที่ต้องใส่ในเพลง
                    </label>
                    <input
                      type="text"
                      value={keyNames}
                      onChange={(e) => setKeyNames(e.target.value)}
                      placeholder="เช่น น้องมีนา, แฟนชื่อมิ้นต์, ร้าน Sweet Bun Cafe"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      ประโยคเด็ด / คำสำคัญที่อยากให้มีในเพลง
                    </label>
                    <input
                      type="text"
                      value={keyPhrases}
                      onChange={(e) => setKeyPhrases(e.target.value)}
                      placeholder="เช่น ขอบคุณที่อยู่ข้างกันเสมอ, แปรงฟันให้สะอาดนะ"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      สิ่งที่ไม่อยากให้มี / คำต้องห้าม (ถ้ามี)
                    </label>
                    <input
                      type="text"
                      value={avoidNotes}
                      onChange={(e) => setAvoidNotes(e.target.value)}
                      placeholder="เช่น ไม่เอาคำหยาบ, ไม่เอาโทนเศร้าเกินไป"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white"
                    />
                  </div>

                  {jobType !== 'music_only' && (
                    <div className="space-y-3 rounded-2xl border border-purple-200 bg-purple-50/40 p-4 sm:col-span-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-indigo-950">
                          รายละเอียดภาพ/ฉาก/ตัวละครการ์ตูนที่อยากได้ในวิดีโอ
                        </label>
                        <input
                          type="text"
                          value={visualDirection}
                          onChange={(e) => setVisualDirection(e.target.value)}
                          placeholder="เช่น การ์ตูน 2D สีพาสเทล ฉากทะเลตอนเย็น มีตัวละครใส่ชุดสีฟ้า..."
                          className="w-full rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                        />
                      </div>

                      <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-purple-900">
                        <input
                          type="checkbox"
                          checked={useSelfPhotoForCartoon}
                          onChange={(e) => setUseSelfPhotoForCartoon(e.target.checked)}
                          className="h-4 w-4 rounded accent-violet-600"
                        />
                        <span>
                          ต้องการใช้รูปตัวเอง/คนสำคัญเป็นต้นแบบตัวละครการ์ตูน (ส่งรูปที่เห็นหน้าชัดเจน)
                        </span>
                      </label>

                      {useSelfPhotoForCartoon && (
                        <div className="rounded-2xl border border-purple-200 bg-white p-3.5">
                          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                            <ShieldCheck className="h-4 w-4 shrink-0" />
                            <span>
                              ข้อมูลและรูปภาพของลูกค้าจะถูกเก็บเป็นความลับ เห็นได้เฉพาะแอดมินหลังบ้านเท่านั้น ห้ามเปิดเผยในสาธารณะ
                            </span>
                          </div>
                          {cartoonRefPhotoUrl ? (
                            <div className="relative inline-block">
                              <img
                                src={cartoonRefPhotoUrl}
                                alt="รูปต้นแบบการ์ตูน"
                                className="max-h-36 rounded-xl border border-purple-200 object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => setCartoonRefPhotoUrl('')}
                                className="absolute -right-2 -top-2 rounded-full bg-slate-900 p-1 text-white hover:bg-rose-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-purple-200 bg-purple-50/30 p-4 text-center hover:border-violet-400">
                              <ImagePlus className="h-6 w-6 text-purple-500" />
                              <span className="mt-1 text-xs font-bold text-indigo-950">
                                อัปโหลดรูปที่เห็นหน้าชัดเจน (JPG / PNG)
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleUploadCartoonPhoto}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      เรื่องราว / เหตุการณ์ทั้งหมดที่อยากให้เล่าในเพลงและวิดีโอ (พิมพ์ได้เต็มที่เลยค่ะ) *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      placeholder="เล่าเรื่องราวตั้งแต่ต้น–กลาง–จบ ความทรงจำที่ประทับใจ ความรู้สึกที่อยากส่งต่อ หรือรายละเอียดที่อยากให้ทีมงานนำไปแต่งเพลงและออกแบบวิดีโอให้ตรงใจที่สุด..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/15"
                    />
                  </div>
                </div>

                {/* 4. Payment & Slip Upload Section */}
                <div
                  id="payment-section"
                  className="rounded-3xl border-2 border-purple-200/80 bg-gradient-to-br from-purple-50/80 via-pink-50/50 to-amber-50/50 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-xs">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold text-indigo-950 sm:text-base">
                          4. ชำระเงินและแนบสลิป (ยืนยันแล้วติดต่อกลับบรีฟใน 3–5 วัน)
                        </h3>
                        <p className="text-xs text-slate-600">
                          {data.profile.paymentConfig.paymentNote}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Exact Amount Due Banner */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-300 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 px-4 py-3.5 text-white shadow-md shadow-purple-500/20">
                    <div>
                      <div className="text-[11px] font-semibold text-purple-100">
                        ยอดที่ลูกค้าต้องโอนชำระ ({JOB_TYPE_META[jobType].shortLabel} •{' '}
                        {CATEGORY_META[category].shortLabel} •{' '}
                        {getDurationTierMeta(category, durationTier).shortLabel})
                      </div>
                      <div className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                        ฿{calculatedRate.toLocaleString()} บาท
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyAmount}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/30"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copiedAmount ? 'คัดลอกยอดแล้ว!' : 'คัดลอกยอดโอน'}</span>
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-12">
                    {/* Bank & QR info */}
                    <div className="flex flex-col justify-between rounded-2xl border border-purple-200/70 bg-white p-4 md:col-span-6">
                      <div className="space-y-1.5 text-xs">
                        <div className="font-bold text-purple-700">
                          {data.profile.paymentConfig.bankName}
                        </div>
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-purple-50 px-3 py-2">
                          <span className="font-mono text-base font-extrabold text-indigo-950">
                            {data.profile.paymentConfig.accountNumber}
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-purple-700 shadow-xs hover:bg-purple-100"
                          >
                            <Copy className="h-3 w-3" />
                            <span>{copiedAccount ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
                          </button>
                        </div>
                        <div className="text-slate-600">
                          ชื่อบัญชี:{' '}
                          <strong className="text-slate-900">
                            {data.profile.paymentConfig.accountName}
                          </strong>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-col items-center justify-center rounded-2xl border border-dashed border-purple-200 bg-purple-50/40 p-3">
                        {activeQrUrl ? (
                          <>
                            <img
                              src={activeQrUrl}
                              alt={`QR Code รับชำระเงิน ฿${calculatedRate}`}
                              className="max-h-52 rounded-xl object-contain shadow-xs"
                            />
                            <span
                              className={`mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                exactAmountQrUrl
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-purple-100 text-purple-800'
                              }`}
                            >
                              {exactAmountQrUrl
                                ? `QR Code ระบุยอด ฿${calculatedRate.toLocaleString()} (สแกนจ่ายตรงยอดได้ทันที)`
                                : `QR Code แบบไม่ระบุจำนวนเงิน — สแกนแล้วกรอกยอด ฿${calculatedRate.toLocaleString()} บาท`}
                            </span>
                          </>
                        ) : (
                          <div className="py-4 text-center text-xs text-slate-500">
                            <QrCode className="mx-auto mb-1.5 h-8 w-8 text-purple-400" />
                            <div>
                              สแกน QR Code ยอด ฿{calculatedRate.toLocaleString()} (เจ้าของสตูดิโอสามารถอัปโหลดรูป QR ตามยอดได้ในหน้าตั้งค่าหลังบ้าน)
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Slip Upload */}
                    <div className="flex flex-col justify-between rounded-2xl border border-purple-200/70 bg-white p-4 md:col-span-6">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-800">
                          แนบรูปสลิปการโอนเงิน
                        </label>
                        {paymentSlipUrl ? (
                          <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/40 p-2">
                            <img
                              src={paymentSlipUrl}
                              alt="ตัวอย่างสลิปการโอนเงิน"
                              className="mx-auto max-h-44 rounded-xl object-contain"
                            />
                            <button
                              type="button"
                              onClick={() => setPaymentSlipUrl('')}
                              className="absolute right-2 top-2 rounded-full bg-slate-900/75 p-1 text-white hover:bg-rose-600"
                              title="ลบรูปสลิป"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                            <div className="mt-1.5 text-center text-[11px] font-semibold text-emerald-700">
                              แนบสลิปเรียบร้อยแล้ว พร้อมส่งให้แอดมินยืนยัน
                            </div>
                          </div>
                        ) : (
                          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50/30 px-4 py-6 text-center transition hover:border-violet-400 hover:bg-purple-50/70">
                            <ImagePlus className="h-7 w-7 text-purple-500" />
                            <span className="mt-2 text-xs font-bold text-indigo-950">
                              คลิกเพื่ออัปโหลดรูปสลิปโอนเงิน
                            </span>
                            <span className="mt-0.5 text-[11px] text-slate-500">
                              รองรับไฟล์รูปภาพ JPG / PNG
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleUploadSlip}
                              className="hidden"
                            />
                          </label>
                        )}
                        {slipError && (
                          <p className="mt-1.5 text-xs font-semibold text-rose-600">{slipError}</p>
                        )}
                      </div>

                      <div className="mt-3">
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          ยอดเงินที่โอนตามสลิป (บาท) — ยอดที่ต้องโอน ฿{calculatedRate.toLocaleString()}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={paidAmount}
                          onChange={(e) => setPaidAmount(e.target.value)}
                          placeholder={String(calculatedRate)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm font-bold outline-none focus:border-violet-500 focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Service SLA & Revision Policy Box */}
                <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950">
                  <div className="font-display font-bold text-amber-900">
                    เงื่อนไขและระยะเวลาการทำงานของ Daily Studio
                  </div>
                  <ul className="mt-1 space-y-0.5 text-amber-900/90">
                    <li>
                      • <strong>ติดต่อกลับบรีฟรายละเอียดที่ชัดเจนก่อนสร้างงาน</strong> ภายใน{' '}
                      <strong>3–5 วัน</strong> หลังจากยืนยันการชำระเงินแล้ว
                    </li>
                    <li>
                      • <strong>ส่งมอบงานภายใน 10 วัน</strong> หลังจากสรุปบรีฟงานเรียบร้อยแล้ว
                    </li>
                    <li>
                      • <strong>แก้ไขงานได้ 1 ครั้ง</strong> ตามรายละเอียดบรีฟที่ตกลงไว้
                    </li>
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-slate-500">
                    {paymentSlipUrl
                      ? 'แนบสลิปแล้ว • กดส่งเพื่อให้แอดมินยืนยันและเริ่มทำงานทันที'
                      : 'กดส่งบรีฟแล้วรับรหัสติดตามงานทันที (หรือแนบสลิปโอนเงินด้านบนเพื่อเริ่มงานทันที)'}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-violet-500/25 transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {paymentSlipUrl ? 'ส่งบรีฟ + สลิปเพื่อเริ่มงานทันที' : 'ส่งบรีฟสั่งทำโปรเจกต์'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* REAL-TIME CLIENT ORDER TRACKER + DRAFT APPROVAL + PAID REVISIONS + RECEIPT */}
      <ClientOrderTracker
        trackingQuery={trackingQuery}
        onTrackingQueryChange={setTrackingQuery}
      />

      {/* FAQ & TERMS QUICK ACCESS */}
      <section id="faq-section" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="rounded-3xl border border-purple-200/80 bg-white/95 p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-indigo-950 sm:text-2xl">
                  คำถามที่พบบ่อย &amp; เงื่อนไขสิทธิ์การใช้งาน
                </h2>
                <p className="text-xs text-slate-500">
                  ย่อกระชับอ่านง่ายบนมือถือ — กดเปิดป๊อปอัปเพื่อดูรายละเอียดเต็มได้ทันที
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveInfoModal('faq_medium')}
                className="rounded-xl bg-purple-100 px-4 py-2 text-xs font-bold text-purple-800 hover:bg-purple-200"
              >
                เปิดป๊อปอัป FAQ (กลาง)
              </button>
              <button
                type="button"
                onClick={() => setActiveInfoModal('terms_large')}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95"
              >
                เงื่อนไขสิทธิ์ &amp; ข้อควรระวังยิงแอด (ใหญ่)
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[
              {
                q: 'Q: ใช้เวลาทำนานแค่ไหน?',
                a: 'ส่งดราฟต์เนื้อเพลง/Storyboard ให้ตรวจภายใน 1–3 วันหลังชำระเงิน (เน้นย้ำให้ลูกค้ากดยืนยันเนื้อเพลง/Storyboard ก่อนเริ่มผลิต) จากนั้นส่งมอบงานสมบูรณ์ภายใน 3–7 วันทำการ (เพลง + วิดีโอ 5–10 วันทำการ) รวมระยะเวลาทั้งหมดแล้วลูกค้าจะได้รับงานภายใน 15–20 วันทำการ',
              },
              {
                q: 'Q: ขอแก้ไขงานได้กี่ครั้ง? ถ้าเกินคิดยังไง?',
                a: 'แก้เนื้อเพลงฟรี 2 ครั้ง (เลือกแบบที่ 1 / แก้ครั้งที่ 1 / แก้ครั้งที่ 2 ได้) และแก้วิดีโอ/ซับไตเติ้ลฟรี 1 ครั้ง หากแก้เกิน (ไม่เกิน 5 จุด) คิดเพิ่ม ฿300 หรือเปลี่ยนแนว/แต่งเนื้อใหม่ทั้งหมดหลังผลิตเสียงแล้ว คิดเพิ่ม ฿500 (แนบสลิปในระบบเช็กสถานะ)',
              },
              {
                q: 'Q: จะได้รับไฟล์อะไรบ้าง?',
                a: 'เฉพาะเพลง: MP3 + WAV คุณภาพสูง + เนื้อเพลง • มีวิดีโอ: วิดีโอสูงสุด 1080p HD (9:16 TikTok/Reels/Shorts หรือ 16:9 YouTube) พร้อมซับไตเติ้ลซิงก์ตรงจังหวะ และใบเสร็จรับเงินแนบสลิปทุกออเดอร์',
              },
              {
                q: 'Q: นำไปยิงแอด TikTok / Facebook / YouTube ได้ไหม?',
                a: 'ใช้เชิงพาณิชย์ได้ แต่ระบบ Content ID ของแต่ละแพลตฟอร์มอาจตรวจจับเพลง AI แนะนำให้ติ๊ก "เปิดเผยการใช้ AI (AI-generated content)" หากแพลตฟอร์มมีช่องให้ระบุ และเก็บใบเสร็จรับเงิน/หลักฐานการสั่งทำไว้เผื่อยื่นอุทธรณ์',
              },
            ].map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-purple-100 bg-purple-50/40 p-4"
              >
                <h3 className="font-display text-sm font-bold text-indigo-950">{faq.q}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MULTI-CHANNEL CONTACT SECTION */}
      <section id="contact" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="storybook-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="./mascot-cover.jpg"
                alt="Daily Studio"
                className="h-12 w-12 rounded-2xl border-2 border-purple-300 object-cover object-top shadow-sm"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-600">
                  <MessageCircle className="h-4 w-4" />
                  Contact Daily Studio
                </span>
                <h2 className="font-display mt-0.5 flex items-center gap-2 text-2xl font-bold text-indigo-950 sm:text-3xl">
                  <span>ช่องทางการติดต่อทั้งหมด</span>
                  <SaturnDoodle className="h-7 w-9" />
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  สอบถามคิวงาน ส่งบรีฟเพิ่มเติม หรือคุยไอเดียเพลงและวิดีโอเพลงได้ทุกช่องทางที่สะดวก
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {data.profile.contactChannels.map((ct) => {
              const iconMap = {
                LINE: <MessageCircle className="h-5 w-5 text-emerald-600" />,
                Facebook: <Globe className="h-5 w-5 text-blue-600" />,
                Instagram: <Sparkles className="h-5 w-5 text-pink-600" />,
                TikTok: <Tv className="h-5 w-5 text-slate-900" />,
                Phone: <Phone className="h-5 w-5 text-violet-600" />,
                Email: <Mail className="h-5 w-5 text-amber-600" />,
                Website: <Globe className="h-5 w-5 text-teal-600" />,
              };
              return (
                <a
                  key={ct.id}
                  href={ct.url || '#'}
                  target={ct.url?.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-purple-200/70 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-purple-400 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-purple-50">
                      {iconMap[ct.platform]}
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wide text-purple-600">
                        {ct.platform} • {ct.label}
                      </div>
                      <div className="font-display text-sm font-bold text-indigo-950 group-hover:text-violet-700">
                        {ct.value}
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-purple-600" />
                </a>
              );
            })}
          </div>
        </div>
      </section>
      {/* PRIVATE FEEDBACK SECTION (ADMIN-ONLY VISIBILITY) */}
      <section id="feedback" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="storybook-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="./mascot-cover.jpg"
                alt="Daily Studio"
                className="h-11 w-11 rounded-2xl border-2 border-purple-300 object-cover object-top shadow-sm"
              />
              <div>
                <h2 className="font-display text-xl font-bold text-indigo-950 sm:text-2xl">
                  ส่งความคิดเห็น / ข้อเสนอแนะเพื่อปรับปรุงเว็บไซต์
                </h2>
                <p className="text-xs text-slate-500">
                  ข้อความของคุณจะส่งตรงถึงผู้ดูแลระบบหลังบ้านเท่านั้น ไม่แสดงต่อสาธารณะ
                </p>
              </div>
            </div>
          </div>

          {fbSubmitted && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
              ✓ ส่งความคิดเห็นถึงทีมงานเรียบร้อยแล้ว ขอบคุณสำหรับคำแนะนำนะคะ!
            </div>
          )}

          <form onSubmit={handleSubmitFeedback} className="mt-4 grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <input
                type="text"
                value={fbName}
                onChange={(e) => setFbName(e.target.value)}
                placeholder="ชื่อเล่นของคุณ (ไม่บังคับ)"
                className="w-full rounded-xl border border-purple-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={fbTopic}
                onChange={(e) => setFbTopic(e.target.value)}
                className="w-full rounded-xl border border-purple-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                <option value="ข้อเสนอแนะปรับปรุงหน้าเว็บ">ข้อเสนอแนะปรับปรุงหน้าเว็บ</option>
                <option value="อยากให้เพิ่มฟีเจอร์ใหม่">อยากให้เพิ่มฟีเจอร์ใหม่</option>
                <option value="แจ้งปัญหาการใช้งาน">แจ้งปัญหาการใช้งาน</option>
                <option value="รีวิวความประทับใจ">รีวิวความประทับใจ</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95"
              >
                <Send className="h-4 w-4" />
                <span>ส่งความคิดเห็นถึงแอดมิน</span>
              </button>
            </div>
            <div className="sm:col-span-12">
              <textarea
                required
                rows={3}
                value={fbMessage}
                onChange={(e) => setFbMessage(e.target.value)}
                placeholder="พิมพ์ข้อเสนอแนะ หรือสิ่งที่อยากให้ปรับปรุงเพิ่มเติมได้เลยค่ะ (เห็นเฉพาะแอดมินหลังบ้านเท่านั้น)..."
                className="w-full rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>
          </form>
        </div>
      </section>

      {/* 3-Tier Mobile-Friendly Modals */}
      <StudioModals
        activeModal={activeInfoModal}
        onClose={() => setActiveInfoModal(null)}
      />
    </div>
  );
}
