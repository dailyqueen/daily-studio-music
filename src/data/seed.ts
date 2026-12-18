import {
  CategoryRateTable,
  ChecklistItem,
  ContentCategory,
  DurationTier,
  JobType,
  OrderStatus,
  PaymentStatus,
  StudioData,
} from '../types';

export const DURATION_TIER_META: Record<
  DurationTier,
  { label: string; shortLabel: string; description: string }
> = {
  short: {
    label: 'เพลง Short สั้นๆ (30–60 วินาที)',
    shortLabel: 'Short 30–60 วิ',
    description: 'เหมาะสำหรับ TikTok / Reels / YouTube Shorts / จิงเกิ้ล / เพลงเซอร์ไพรส์สั้น',
  },
  full: {
    label: 'เพลงฉบับเต็ม (2–5 นาที ตามเนื้อหาเรื่องราว • แนะนำ)',
    shortLabel: '2–5 นาที (แนะนำ)',
    description: 'ความยาว 2–5 นาทีตามเนื้อหาเรื่องราวที่บรีฟมา (แนะนำไม่ระบุตายตัวเพื่อให้เพลงลงตัวที่สุด)',
  },
};

export const OCCASION_OPTIONS: string[] = [
  'วันเกิด',
  'ง้อแฟน',
  'ครบรอบ / แต่งงาน',
  'โปรโมตสินค้า / แบรนด์',
  'ช่อง YouTube / TikTok',
  'เพลงเด็ก / กล่อมเด็ก',
  'ให้กำลังใจ / เรื่องเล่าชีวิต',
  'อื่นๆ',
];

export const MOOD_OPTIONS: string[] = [
  'อบอุ่น',
  'สนุกสนาน',
  'ซึ้งกินใจ',
  'ตลกน่ารัก',
  'เศร้า',
  'อกหัก',
  'แฟนทิ้ง',
  'แฟนนอกใจ',
];

export const PORTFOLIO_STYLE_GROUPS: string[] = [
  'เพลงน่ารักสดใส',
  'เพลงกล่อมเด็ก',
  'เพลงให้กำลังใจ',
  'เพลงป๊อป/อะคูสติก',
];

export function getDurationTierMeta(
  _category: ContentCategory,
  tier: DurationTier
): { label: string; shortLabel: string; description: string } {
  return DURATION_TIER_META[tier];
}

export const DEFAULT_GIFT_THEMES: string[] = [
  'ทำเพลงเป็นของขวัญวันสำคัญต่างๆ (วันเกิด / ครบรอบ / แต่งงาน)',
  'ทำเพลงจากเรื่องเล่าในชีวิตของตัวเอง',
  'ทำเพลงจากความรู้สึก',
  'เพลงให้แฟน / คนรัก',
  'เพลงให้ครอบครัว / พ่อแม่ / ลูกน้อย',
];

export const MUSIC_GENRE_OPTIONS: string[] = [
  'Pop / Acoustic อบอุ่น',
  'Ballad ซึ้งๆ ช้าๆ',
  'R&B / Soul ละมุน',
  'Lo-fi / Chill สบายๆ',
  'เพลงเด็กจังหวะสนุกสนาน',
  'Music Box / เปียโนกล่อมเด็ก',
  'Indie / Folk',
  'ลูกทุ่ง / เพื่อชีวิต',
  'Hip-Hop / Rap',
  'แนวอื่นๆ (ระบุเพิ่มเติมในบรีฟ)',
];

export const VOCAL_STYLE_OPTIONS: string[] = [
  'เสียงร้องผู้หญิง (อบอุ่น / น่ารัก)',
  'เสียงร้องผู้ชาย (นุ่ม / ละมุน)',
  'เสียงร้องคู่ ชาย–หญิง (Duet)',
  'เสียงเด็กสดใส (เหมาะกับเพลงเด็ก)',
  'ดนตรีบรรเลงอย่างเดียว (ไม่มีเสียงร้อง)',
];

export const USAGE_RIGHTS_OPTIONS: string[] = [
  'ใช้งานส่วนตัว / มอบเป็นของขวัญ / โพสต์โซเชียลทั่วไป (รวมในราคาแล้ว)',
  'ใช้งานเชิงพาณิชย์ / โปรโมตสินค้า / ลงช่องสร้างรายได้ (แจ้งรายละเอียดในบรีฟ)',
];

// ราคาตลาดไทยสำหรับสตูดิโอรับทำเพลง & วิดีโอเพลงด้วย AI + ทีมครีเอทีฟ (เริ่มต้น ฿490 สำหรับ Short 30–60 วิ)
export const DEFAULT_CATEGORY_RATES: CategoryRateTable = {
  love_family: {
    music_only: { short: 590, full: 1290 },
    video_only: { short: 590, full: 1090 },
    music_and_video: { short: 890, full: 1790 },
  },
  kids_learning: {
    music_only: { short: 490, full: 1090 },
    video_only: { short: 490, full: 990 },
    music_and_video: { short: 790, full: 1590 },
  },
  lullaby: {
    music_only: { short: 490, full: 990 },
    video_only: { short: 490, full: 890 },
    music_and_video: { short: 790, full: 1490 },
  },
  story_song: {
    music_only: { short: 490, full: 1190 },
    video_only: { short: 490, full: 990 },
    music_and_video: { short: 790, full: 1690 },
  },
  brand_jingle: {
    music_only: { short: 590, full: 1490 },
    video_only: { short: 590, full: 1190 },
    music_and_video: { short: 890, full: 1990 },
  },
};

export const JOB_TYPE_META: Record<
  JobType,
  {
    label: string;
    shortLabel: string;
    description: string;
    deliverables: string[];
    badgeClass: string;
    gradient: string;
  }
> = {
  music_only: {
    label: 'เฉพาะเพลง (ไม่มีวิดีโอ)',
    shortLabel: 'ไม่มีวิดีโอ (เฉพาะเพลง)',
    description:
      'แต่งเนื้อเพลงจากบรีฟจริง + สร้างดนตรีและเสียงร้องด้วย AI ระดับโปร พร้อมขัดเกลาและมิกซ์เสียงให้ฟังธรรมชาติ',
    deliverables: ['ไฟล์เพลง MP3 / WAV คุณภาพสูง', 'ไฟล์เนื้อเพลงฉบับสมบูรณ์', 'สิทธิ์ใช้งานส่วนตัวและโซเชียล'],
    badgeClass: 'bg-violet-100 text-violet-700 border-violet-200',
    gradient: 'from-violet-500 to-fuchsia-500',
  },
  music_and_video: {
    label: 'เพลง + วิดีโอเพลง (มีวิดีโอ)',
    shortLabel: 'มีวิดีโอ (เพลง + MV)',
    description:
      'ครบเซ็ตทั้งแต่งเพลงด้วย AI + ผลิตวิดีโอเพลง Lyric Video / AI การ์ตูนกราฟิก เพิ่มเพียง +฿300 (Short) / +฿500 (เพลงเต็ม)',
    deliverables: ['ไฟล์เพลง MP3 / WAV + เนื้อเพลง', 'วิดีโอเพลง Full HD (16:9 หรือ 9:16)', 'ภาพประกอบสไตล์การ์ตูน/กราฟิก + ซับเนื้อเพลง'],
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-200',
    gradient: 'from-teal-500 to-cyan-500',
  },
  video_only: {
    label: 'เฉพาะวิดีโอเพลง (มีเพลงมาแล้ว)',
    shortLabel: 'เฉพาะวิดีโอเพลง',
    description:
      'สำหรับลูกค้าที่มีไฟล์เพลงอยู่แล้ว ต้องการทำ Lyric Video หรือวิดีโอเพลงการ์ตูนกราฟิกด้วยเครื่องมือ AI + ตัดต่อซิงก์จังหวะ',
    deliverables: ['วิดีโอเพลง Full HD พร้อมลงช่อง', 'ออกแบบภาพ/ตัวละครด้วย AI + กราฟิก', 'ซับเนื้อเพลง/คาราโอเกะซิงก์ตรงจังหวะ'],
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    gradient: 'from-amber-400 to-orange-500',
  },
};

export const CATEGORY_META: Record<
  ContentCategory,
  {
    label: string;
    shortLabel: string;
    tagline: string;
    badgeClass: string;
    dotColor: string;
  }
> = {
  love_family: {
    label: 'เพลงของขวัญ / เรื่องเล่า / แฟน & ครอบครัว',
    shortLabel: 'แฟน & ครอบครัว',
    tagline: 'ทำเพลงเป็นของขวัญวันสำคัญ ทำเพลงจากเรื่องเล่าในชีวิต ทำเพลงจากความรู้สึก ให้แฟนและครอบครัว',
    badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
    dotColor: 'bg-rose-500',
  },
  kids_learning: {
    label: 'เพลงเด็ก & เพลงสอนเด็ก',
    shortLabel: 'เพลงสอนเด็ก',
    tagline: 'เพลงจำง่าย สนุกสนาน เสริมพัฒนาการ ภาษา นับเลข และกิจวัตรประจำวันสำหรับเจ้าตัวเล็ก',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    dotColor: 'bg-amber-500',
  },
  lullaby: {
    label: 'เพลงกล่อมเด็ก',
    shortLabel: 'เพลงกล่อมเด็ก',
    tagline: 'ท่วงทำนองละมุน อบอุ่น ใส่ชื่อน้องลงในเพลงได้ ช่วยให้หลับฝันดี',
    badgeClass: 'bg-sky-100 text-sky-700 border-sky-200',
    dotColor: 'bg-sky-500',
  },
  story_song: {
    label: 'เพลงนิทาน & วิดีโอเพลงนิทาน',
    shortLabel: 'เพลงนิทาน',
    tagline: 'เปลี่ยนนิทานและจินตนาการเป็นบทเพลงแสนสนุก พร้อมวิดีโอเพลงการ์ตูนประกอบสุดน่ารัก',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
  },
  brand_jingle: {
    label: 'เพลงแบรนด์ / จิงเกิ้ล / เพลงลงช่อง',
    shortLabel: 'เพลงแบรนด์ & ช่อง',
    tagline: 'เพลงติดหูสำหรับโปรโมตร้านค้า สินค้า เพลงธีมช่อง YouTube และคลิปไวรัล TikTok/Reels',
    badgeClass: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    dotColor: 'bg-indigo-500',
  },
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string; stepIndex: number }
> = {
  new: {
    label: 'รับบรีฟใหม่',
    colorClass: 'bg-blue-100 text-blue-700 border-blue-200',
    stepIndex: 0,
  },
  quoting: {
    label: 'รอยืนยันชำระ / นัดบรีฟ',
    colorClass: 'bg-amber-100 text-amber-800 border-amber-200',
    stepIndex: 1,
  },
  in_production: {
    label: 'กำลังสร้างเพลง/วิดีโอ',
    colorClass: 'bg-violet-100 text-violet-700 border-violet-200',
    stepIndex: 2,
  },
  review: {
    label: 'ส่งดราฟต์ตรวจ / แก้ไข',
    colorClass: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200',
    stepIndex: 3,
  },
  completed: {
    label: 'ส่งมอบเสร็จสมบูรณ์',
    colorClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    stepIndex: 4,
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; colorClass: string }
> = {
  unpaid: { label: 'ยังไม่ชำระ (ชำระเต็มจำนวนก่อนเริ่มงาน)', colorClass: 'bg-slate-100 text-slate-600' },
  pending_verification: {
    label: 'แนบสลิปแล้ว • รอแอดมินยืนยัน',
    colorClass: 'bg-sky-100 text-sky-700 border border-sky-200',
  },
  paid: { label: 'ยืนยันชำระเต็มจำนวนแล้ว • เริ่มรับออเดอร์', colorClass: 'bg-emerald-100 text-emerald-700' },
};

export function createDefaultChecklist(jobType: JobType): ChecklistItem[] {
  const items: ChecklistItem[] = [
    { id: 'chk-brief', label: 'ติดต่อกลับสรุปบรีฟรายละเอียดให้ชัดเจน (ภายใน 3–5 วัน)', track: 'general', done: false },
  ];

  if (jobType === 'music_only' || jobType === 'music_and_video') {
    items.push(
      { id: 'chk-lyrics', label: 'แต่งและเกลาเนื้อเพลงภาษาไทยให้ตรงบรีฟ', track: 'audio', done: false },
      { id: 'chk-melody', label: 'สร้างทำนองและเสียงร้องด้วยเครื่องมือ AI + คัดเลือกเทคที่ดีที่สุด', track: 'audio', done: false },
      { id: 'chk-mix', label: 'ตัดต่อ มิกซ์ และมาสเตอร์ไฟล์เพลง MP3/WAV', track: 'audio', done: false }
    );
  }

  if (jobType === 'video_only' || jobType === 'music_and_video') {
    items.push(
      { id: 'chk-storyboard', label: 'วางฉากและสร้างภาพประกอบ/การ์ตูนด้วย AI', track: 'video', done: false },
      { id: 'chk-motion', label: 'ตัดต่อวิดีโอเพลง โมชันกราฟิก และซับเนื้อเพลงคาราโอเกะ', track: 'video', done: false },
      { id: 'chk-render', label: 'เรนเดอร์วิดีโอเพลง Full HD และตรวจซิงก์จังหวะ', track: 'video', done: false }
    );
  }

  items.push({ id: 'chk-deliver', label: 'ส่งมอบงาน (ภายใน 10 วันหลังบรีฟ) / แก้ไขตามบรีฟ 1 ครั้ง', track: 'general', done: false });
  return items;
}

export const INITIAL_STUDIO_DATA: StudioData = {
  feedbacks: [],
  admins: [
    {
      id: 'adm-owner',
      name: 'เจ้าของสตูดิโอ (Owner)',
      username: 'admin',
      pin: '1234',
      role: 'owner',
      createdAt: '2026-12-11',
    },
  ],
  profile: {
    studioName: 'Daily Studio',
    tagline:
      'สตูดิโอรับทำเพลงและวิดีโอเพลงด้วยพลัง AI + ทีมครีเอทีฟ — แต่งเนื้อเพลงจริง ผสานเทคโนโลยี AI สร้างดนตรีและภาพการ์ตูนสุดน่ารัก',
    lineId: '@dailystudio',
    email: 'hello@dailystudio.co',
    queueStatus: 'เปิดรับคิวเดือนนี้ (ว่าง 4 คิว)',
    acceptingOrders: true,
    startingPrices: {
      music_only: 490,
      video_only: 490,
      music_and_video: 790,
    },
    categoryRates: DEFAULT_CATEGORY_RATES,
    customGiftThemes: DEFAULT_GIFT_THEMES,
    paymentConfig: {
      bankName: 'ธนาคารกสิกรไทย (KBANK) / พร้อมเพย์',
      accountNumber: '012-3-45678-9',
      accountName: 'Daily Studio (Music & Kids Animation)',
      qrCodeUrl: '',
      qrCodesByAmount: {},
      paymentNote:
        'ชำระเต็มจำนวนแล้วถึงจะเริ่มรับออเดอร์ • เมื่อยืนยันการชำระเงินแล้ว ทีมงานจะติดต่อกลับบรีฟรายละเอียดใน 3–5 วัน • รวมระยะเวลาทั้งหมดได้รับงานสมบูรณ์ภายใน 15–20 วันทำการ',
    },
    contactChannels: [
      {
        id: 'ct-1',
        platform: 'LINE',
        label: 'LINE Official (ตอบไวที่สุด)',
        value: '@dailystudio',
        url: 'https://line.me',
      },
      {
        id: 'ct-2',
        platform: 'Facebook',
        label: 'Facebook Page / Inbox',
        value: 'Daily Studio Music & Kids',
        url: 'https://facebook.com',
      },
      {
        id: 'ct-3',
        platform: 'TikTok',
        label: 'TikTok DM',
        value: '@dailystudio.gifts',
        url: 'https://www.tiktok.com',
      },
      {
        id: 'ct-4',
        platform: 'Phone',
        label: 'โทรสอบถามด่วน',
        value: '089-000-0000',
        url: 'tel:0890000000',
      },
      {
        id: 'ct-5',
        platform: 'Email',
        label: 'อีเมลติดต่องาน',
        value: 'hello@dailystudio.co',
        url: 'mailto:hello@dailystudio.co',
      },
    ],
  },
  channels: [
    {
      id: 'ch-1',
      name: 'Daily Studio Kids — เพลงเด็ก & เพลงนิทาน',
      platform: 'YouTube',
      handle: '@DailyStudioKids',
      url: 'https://www.youtube.com',
      description: 'รวมเพลงสอนเด็ก เพลงกล่อมเด็ก และวิดีโอเพลงนิทานการ์ตูนสีสันสดใสสำหรับครอบครัว',
      highlight: '120+ ผลงานเพลง & วิดีโอเพลง',
      color: 'from-rose-500 to-orange-500',
    },
    {
      id: 'ch-2',
      name: 'Daily Studio Gifts — เพลงแทนใจ',
      platform: 'TikTok',
      handle: '@dailystudio.gifts',
      url: 'https://www.tiktok.com',
      description: 'ตัวอย่างเพลงแต่งพิเศษให้แฟน วันครบรอบ เรื่องเล่าในชีวิต พร้อมคลิปวิดีโอเพลงน่ารัก',
      highlight: 'คลิปตัวอย่างเพลงสั้นเพียบ',
      color: 'from-violet-600 to-fuchsia-500',
    },
    {
      id: 'ch-3',
      name: 'Daily Studio Music Playlist',
      platform: 'Spotify',
      handle: 'Daily Studio Music',
      url: 'https://open.spotify.com',
      description: 'เพลย์ลิสต์เพลงกล่อมเด็ก เพลงเด็ก และเพลงความหมายดีๆ ฟังสบายได้ทุกแพลตฟอร์ม',
      highlight: 'ฟังได้ทุกแพลตฟอร์มสตรีมมิ่ง',
      color: 'from-emerald-500 to-teal-500',
    },
  ],
  portfolio: [
    {
      id: 'pf-1',
      title: 'แปรงฟันกันเถอะเจ้ากระต่ายน้อย',
      category: 'kids_learning',
      jobType: 'music_and_video',
      description: 'เพลงสอนเด็ก 2–5 ขวบให้รักการแปรงฟัน แต่งเนื้อร้องสดใส ผสาน AI สร้างดนตรีและวิดีโอเพลงการ์ตูน 2D คาราโอเกะ',
      duration: '02:15',
      coverUrl: '',
      accentGradient: 'from-amber-400 via-orange-400 to-rose-400',
      mediaUrl: 'https://www.youtube.com',
      styleGroup: 'เพลงน่ารักสดใส',
      channelName: 'Daily Studio Kids',
      featured: true,
      tags: ['เพลงสอนเด็ก', 'AI Music + MV', 'คาราโอเกะ'],
      previewPreset: 'kids',
    },
    {
      id: 'pf-2',
      title: 'ดาวน้อยกล่อมฝัน (Lullaby)',
      category: 'lullaby',
      jobType: 'music_only',
      description: 'เพลงกล่อมเด็กโทนอคูสติกเปียโนและมิวสิกบ็อกซ์ ใส่ชื่อน้องลงในเนื้อเพลงได้ตามสั่ง สร้างด้วย AI + มิกซ์เสียงนุ่มละมุน',
      duration: '03:20',
      coverUrl: '',
      accentGradient: 'from-sky-400 via-indigo-400 to-violet-500',
      mediaUrl: 'https://open.spotify.com',
      styleGroup: 'เพลงกล่อมเด็ก',
      channelName: 'Daily Studio Music',
      featured: true,
      tags: ['เพลงกล่อมเด็ก', 'Music Box', 'ใส่ชื่อน้อง'],
      previewPreset: 'lullaby',
    },
    {
      id: 'pf-3',
      title: 'ขอบคุณที่จับมือกันมา 5 ปี',
      category: 'love_family',
      jobType: 'music_and_video',
      description: 'เพลงของขวัญวันครบรอบแต่งจากเรื่องราวจริงของคู่รัก พร้อมวิดีโอเพลง Lyric Video เล่าไทม์ไลน์ความทรงจำสุดอบอุ่น',
      duration: '03:10',
      coverUrl: '',
      accentGradient: 'from-rose-500 via-pink-500 to-fuchsia-500',
      mediaUrl: 'https://www.tiktok.com',
      styleGroup: 'เพลงป๊อป/อะคูสติก',
      channelName: 'Daily Studio Gifts',
      featured: true,
      tags: ['เพลงให้แฟน', 'วันครบรอบ', 'Lyric Video'],
      previewPreset: 'love',
    },
    {
      id: 'pf-4',
      title: 'เพลงนิทาน: เจ้าหมีน้อยกับร่มสีรุ้ง',
      category: 'story_song',
      jobType: 'video_only',
      description: 'ผลิตวิดีโอเพลงนิทานการ์ตูนจากไฟล์เพลงของลูกค้า ออกแบบฉากด้วย AI พร้อมโมชันนุ่มนวลและซับเนื้อเพลงอ่านง่าย',
      duration: '02:45',
      coverUrl: '',
      accentGradient: 'from-emerald-400 via-teal-500 to-cyan-500',
      mediaUrl: 'https://www.youtube.com',
      styleGroup: 'เพลงน่ารักสดใส',
      channelName: 'Daily Studio Kids',
      featured: true,
      tags: ['เพลงนิทาน', 'AI Visual MV', 'เฉพาะวิดีโอเพลง'],
      previewPreset: 'story',
    },
    {
      id: 'pf-5',
      title: 'คาเฟ่ละมุนใจ (Jingle Short 45 วิ)',
      category: 'brand_jingle',
      jobType: 'music_and_video',
      description: 'เพลงสั้น 45 วินาทีติดหูสำหรับโปรโมตร้านคาเฟ่บน TikTok/Reels พร้อมวิดีโอเพลงแนวตั้ง 9:16 และซับเนื้อเพลง',
      duration: '00:45',
      coverUrl: '',
      accentGradient: 'from-indigo-500 via-violet-500 to-purple-600',
      mediaUrl: 'https://www.tiktok.com',
      styleGroup: 'เพลงป๊อป/อะคูสติก',
      channelName: 'Daily Studio Gifts',
      featured: false,
      tags: ['เพลงแบรนด์', 'Short 45 วิ', 'TikTok 9:16'],
      previewPreset: 'brand',
    },
  ],
  orders: [
    {
      id: 'DS-2026-001',
      title: 'เพลงสอนนับเลข 1-10 น้องต้นกล้า',
      clientName: 'คุณแม่แพรว',
      clientContact: 'LINE: praew.mom',
      jobType: 'music_and_video',
      category: 'kids_learning',
      durationTier: 'full',
      status: 'in_production',
      paymentStatus: 'paid',
      budget: 1590,
      deadline: '2026-12-20',
      createdAt: '2026-12-08',
      brief: 'อยากได้เพลงนับเลข 1-10 จังหวะสนุกๆ ให้ลูกวัย 3 ขวบฟัง พร้อมวิดีโอเพลงการ์ตูนสัตว์น่ารักๆ โผล่มาตามตัวเลข และมีตัวหนังสือใหญ่ๆ',
      musicGenre: 'เพลงเด็กจังหวะสนุกสนาน',
      vocalStyle: 'เสียงเด็กสดใส (เหมาะกับเพลงเด็ก)',
      moodAndStyle: 'สดใส ร่าเริง สีพาสเทลสด สไตล์การ์ตูน 2D',
      videoSize: '16:9 แนวนอน (YouTube / ทีวี / พรีเซนต์)',
      deliveryChannel: 'LINE (ส่งลิงก์/ไฟล์ทางไลน์)',
      referenceUrl: 'เพลงช้าง / Baby Shark เวอร์ชันช้าๆ น่ารัก',
      lyricsOrScript: '[ท่อน 1]\nหนึ่ง สอง สาม มาช่วยกันนับ\nลูกเป็ดตัวน้อยเดินต้วมเตี้ยมมา\nสี่ ห้า หก กระต่ายกระโดดหา\nเจ็ด แปด เก้า สิบ ปรบมือเฮฮา!',
      checklist: [
        { id: 'c1', label: 'ติดต่อกลับสรุปบรีฟรายละเอียดให้ชัดเจน (ภายใน 3–5 วัน)', track: 'general', done: true },
        { id: 'c2', label: 'แต่งเนื้อเพลงและส่งตรวจคำ', track: 'audio', done: true },
        { id: 'c3', label: 'สร้างทำนองและเสียงร้องด้วย AI + คัดเลือกเทคที่ดีที่สุด', track: 'audio', done: true },
        { id: 'c4', label: 'มิกซ์ & มาสเตอร์ไฟล์เสียง MP3/WAV', track: 'audio', done: false },
        { id: 'c5', label: 'สร้างภาพตัวละครสัตว์ 10 ตัวด้วย AI และวางฉาก', track: 'video', done: true },
        { id: 'c6', label: 'ตัดต่อวิดีโอเพลง + ตัวเลข + คาราโอเกะ', track: 'video', done: false },
        { id: 'c7', label: 'เรนเดอร์วิดีโอ Full HD และส่งมอบ', track: 'general', done: false },
      ],
      deliverables: [
        { id: 'd1', label: 'Demo เพลงและเนื้อร้อง v1', url: 'https://drive.google.com', type: 'audio' },
      ],
      internalNotes: 'คุณแม่ชอบโทนสีเหลือง-มิ้นต์ ขอเพิ่มเสียงหัวเราะเด็กตอนจบเพลง',
    },
    {
      id: 'DS-2026-002',
      title: 'เพลงครบรอบแต่งงาน 3 ปี (เซอร์ไพรส์แฟน)',
      clientName: 'คุณก้อง',
      clientContact: 'LINE: kong_k',
      jobType: 'music_only',
      category: 'love_family',
      durationTier: 'full',
      subCategory: 'ทำเพลงเป็นของขวัญวันสำคัญต่างๆ (วันเกิด / ครบรอบ / แต่งงาน)',
      musicGenre: 'Pop / Acoustic อบอุ่น',
      vocalStyle: 'เสียงร้องผู้ชาย (นุ่ม / ละมุน)',
      status: 'review',
      paymentStatus: 'paid',
      budget: 1290,
      deadline: '2026-12-15',
      createdAt: '2026-12-05',
      brief: 'อยากแต่งเพลงแนว Pop อบอุ่น เล่าเรื่องตั้งแต่เจอกันที่คาเฟ่เชียงใหม่จนถึงวันนี้ที่แต่งงานกันครบ 3 ปี ใส่ชื่อเล่นแฟน "มิ้นต์" ในท่อนฮุค',
      moodAndStyle: 'Acoustic Pop อบอุ่น โรแมนติก เสียงร้องนุ่ม',
      deliveryChannel: 'Google Drive (ส่งลิงก์ดาวน์โหลด)',
      referenceUrl: 'คู่ชีวิต - Cocktail',
      lyricsOrScript: '[Hook]\nขอบคุณนะมิ้นต์ที่เดินข้างกันมา\nจากกาแฟแก้วแรกในวันฝนพรำ\nสามปีที่ผ่านมายังจำได้ดี\nเธอคือบ้านที่อบอุ่นที่สุดในใจ...',
      storyboard: 'ฉาก 1: คาเฟ่เชียงใหม่วันฝนตก (0:00–0:45)\nฉาก 2: ภาพทริปเที่ยวและจับมือกัน (0:45–1:40)\nฉาก 3: วันครบรอบแต่งงาน 3 ปี + ข้อความเซอร์ไพรส์ (1:40–3:10)',
      lyricDrafts: [
        {
          version: 1,
          label: 'แบบที่ 1 (ต้นฉบับ)',
          lyrics: '[Verse 1]\nเริ่มจากวันฝนพรำที่คาเฟ่เชียงใหม่\nกาแฟอุ่นๆ กับรอยยิ้มของเธอ\n[Hook]\nขอบคุณนะมิ้นต์ที่เดินข้างกันมา\nสามปีที่ผ่านมายังจำได้ดี\nเธอคือบ้านที่อบอุ่นที่สุดในใจ',
          updatedAt: '2026-12-07',
        },
        {
          version: 2,
          label: 'แบบแก้ครั้งที่ 1 (เพิ่มท่อนสัญญา)',
          lyrics: '[Verse 1]\nเริ่มจากวันฝนพรำที่คาเฟ่เชียงใหม่\nกาแฟอุ่นๆ กับรอยยิ้มของมิ้นต์\n[Hook]\nขอบคุณนะมิ้นต์ที่เดินข้างกันมา\nสามปีที่ผ่านมายังจำได้ดี\nจะจับมือเธอไปทุกปีไม่ปล่อยเลย',
          updatedAt: '2026-12-08',
        },
      ],
      lyricsRevisionsUsed: 1,
      videoRevisionsUsed: 0,
      receiptNumber: 'RCP-DS-2026-002',
      receiptIssuedAt: '2026-12-05',
      checklist: [
        { id: 'c1', label: 'ติดต่อกลับสรุปบรีฟและเรื่องราวความทรงจำ', track: 'general', done: true },
        { id: 'c2', label: 'แต่งเนื้อเพลงภาษาไทย', track: 'audio', done: true },
        { id: 'c3', label: 'สร้างทำนอง & เสียงร้องด้วย AI', track: 'audio', done: true },
        { id: 'c4', label: 'มิกซ์ & มาสเตอร์ไฟล์เสียง WAV/MP3', track: 'audio', done: true },
        { id: 'c5', label: 'ส่งมอบไฟล์ต้นฉบับ', track: 'general', done: false },
      ],
      deliverables: [
        { id: 'd1', label: 'Draft เพลงเต็ม v1 (รอตรวจ)', url: 'https://drive.google.com', type: 'audio' },
        { id: 'd2', label: 'ไฟล์เนื้อเพลง PDF', url: 'https://drive.google.com', type: 'lyrics' },
      ],
      internalNotes: 'ส่งดราฟต์ให้คุณก้องฟังแล้ว รอคอนเฟิร์มส่งไฟล์ฉบับสมบูรณ์',
    },
    {
      id: 'DS-2026-003',
      title: 'วิดีโอเพลงนิทาน "ลูกแมวหลงทาง"',
      clientName: 'ครูแนน (ช่องนิทานครูแนน)',
      clientContact: '089-555-1234',
      jobType: 'video_only',
      category: 'story_song',
      durationTier: 'full',
      status: 'new',
      paymentStatus: 'unpaid',
      budget: 990,
      deadline: '2026-12-26',
      createdAt: '2026-12-11',
      brief: 'มีไฟล์เพลงนิทานความยาว 3 นาทีแล้ว ต้องการทำวิดีโอเพลงการ์ตูนภาพประกอบเคลื่อนไหวนิดๆ พร้อมซับเนื้อเพลงสีสันสดใสสำหรับลง YouTube',
      moodAndStyle: 'ภาพสีน้ำ/นิทานพาสเทล อบอุ่น อ่านง่าย',
      videoSize: '16:9 แนวนอน (YouTube / ทีวี / พรีเซนต์)',
      deliveryChannel: 'Google Drive (ส่งลิงก์ดาวน์โหลด)',
      referenceUrl: 'https://www.youtube.com',
      lyricsOrScript: 'รอรับไฟล์เพลงและเนื้อร้องฉบับเต็มจากครูแนน',
      checklist: createDefaultChecklist('video_only'),
      deliverables: [],
      internalNotes: 'ลูกค้ามีไฟล์เพลงอยู่แล้ว ใช้แพ็กเกจเฉพาะวิดีโอเพลงฉบับเต็ม',
    },
    {
      id: 'DS-2026-004',
      title: 'เพลงจิงเกิ้ลร้านขนมปัง + คลิป TikTok Short',
      clientName: 'คุณบอส (Sweet Bun Cafe)',
      clientContact: 'LINE: sweetbun.cafe',
      jobType: 'music_and_video',
      category: 'brand_jingle',
      durationTier: 'short',
      musicGenre: 'Pop / Acoustic อบอุ่น',
      vocalStyle: 'เสียงร้องผู้หญิง (อบอุ่น / น่ารัก)',
      status: 'completed',
      paymentStatus: 'paid',
      finalHandoverApproved: true,
      budget: 890,
      deadline: '2026-12-09',
      createdAt: '2026-12-03',
      brief: 'ทำเพลงสั้น 45 วินาทีติดหูสำหรับโปรโมตร้านขนมปัง พร้อมวิดีโอเพลงแนวตั้ง 9:16 ใส่ซับเนื้อเพลงลง TikTok/Reels',
      moodAndStyle: 'น่ารักสดใส โทนครีม-ส้มพาสเทล',
      videoSize: '9:16 แนวตั้ง (TikTok / Reels / Shorts)',
      deliveryChannel: 'LINE (ส่งลิงก์/ไฟล์ทางไลน์)',
      referenceUrl: 'เพลงโฆษณาคาเฟ่น่ารักๆ จังหวะสดใส',
      lyricsOrScript: '[Hook]\nหอมกรุ่นจากเตาทุกเช้าที่ Sweet Bun\nนุ่มละมุนทุกคำ มาลองกันนะเธอ!',
      checklist: createDefaultChecklist('music_and_video').map((c) => ({ ...c, done: true })),
      deliverables: [
        { id: 'd1', label: 'ไฟล์เพลง Short 45 วิ WAV/MP3', url: 'https://drive.google.com', type: 'audio' },
        { id: 'd2', label: 'วิดีโอเพลง 9:16 Full HD', url: 'https://drive.google.com', type: 'video' },
      ],
      receiptNumber: 'RCP-DS-2026-004',
      receiptIssuedAt: '2026-12-09',
      internalNotes: 'ส่งมอบครบแล้ว ลูกค้าชอบมาก นัดทำเพลงเทศกาลปีใหม่ต่อ',
    },
  ],
};
