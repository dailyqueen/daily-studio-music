import React, { useState } from 'react';
import {
  BarChart3,
  BellRing,
  CheckCircle2,
  ClipboardList,
  Cloud,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Film,
  FolderKanban,
  ImagePlus,
  KeyRound,
  LayoutList,
  Link2,
  Lock,
  MessageCircle,
  MessageSquareHeart,
  Music,
  Plus,
  QrCode,
  Radio,
  Receipt,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useStudio } from '../store/studioStore';
import {
  CATEGORY_META,
  getDurationTierMeta,
  JOB_TYPE_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  PORTFOLIO_STYLE_GROUPS,
} from '../data/seed';
import {
  ContactChannel,
  ContentCategory,
  CreatorChannel,
  JobType,
  OrderStatus,
  PaymentStatus,
  PortfolioItem,
  StudioOrder,
} from '../types';
import { readImageAsDataUrl } from '../utils/imageUpload';
import {
  CrescentMoonDoodle,
  SaturnDoodle,
  SparkleDoodle,
} from './DoodleDecorations';
import { AdminLoginGate } from './AdminLoginGate';
import { AdminReports } from './AdminReports';
import { ReceiptModal } from './ReceiptModal';
import { ConfirmModal } from './ConfirmModal';

type AdminTab = 'orders' | 'reports' | 'portfolio' | 'channels' | 'feedbacks' | 'admins' | 'settings';

const STATUS_COLUMNS: OrderStatus[] = [
  'new',
  'quoting',
  'in_production',
  'review',
  'completed',
];

const GRADIENT_CHOICES = [
  { label: 'ส้ม-ชมพูสดใส', value: 'from-amber-400 via-orange-400 to-rose-400' },
  { label: 'ฟ้า-ม่วงกล่อมฝัน', value: 'from-sky-400 via-indigo-400 to-violet-500' },
  { label: 'ชมพู-ฟูเชียโรแมนติก', value: 'from-rose-500 via-pink-500 to-fuchsia-500' },
  { label: 'เขียวมิ้นต์-นิทาน', value: 'from-emerald-400 via-teal-500 to-cyan-500' },
  { label: 'ม่วงครีเอทีฟ', value: 'from-indigo-500 via-violet-500 to-purple-600' },
];

interface AdminDashboardProps {
  onBackToStorefront: () => void;
}

export function AdminDashboard({ onBackToStorefront }: AdminDashboardProps) {
  const {
    data,
    cloudStatus,
    lastSyncedAt,
    refreshFromCloud,
    currentAdmin,
    addAdmin,
    updateAdmin,
    deleteAdmin,
    createOrder,
    verifyOrderPayment,
    verifyExtraRevision,
    approveFinalHandover,
    issueOrderReceipt,
    setQrCodeForAmount,
    removeQrCodeForAmount,
    deleteFeedback,
    updateCategoryRate,
    updatePaymentConfig,
    addContactChannel,
    deleteContactChannel,
    addGiftTheme,
    deleteGiftTheme,
    updateOrder,
    deleteOrder,
    addPortfolioItem,
    deletePortfolioItem,
    addChannel,
    deleteChannel,
    updateProfile,
    exportJson,
    importJson,
    resetDemoData,
  } = useStudio();

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [searchText, setSearchText] = useState('');
  const [filterJobType, setFilterJobType] = useState<JobType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<ContentCategory | 'all'>('all');
  const [statusQuickFilter, setStatusQuickFilter] = useState<'all' | 'new' | 'active' | 'review'>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);

  // Double-confirmation modal state for delete / cancel / critical edits
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    danger?: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  const askConfirm = (cfg: Omit<typeof confirmState, 'open'>) => {
    setConfirmState({ ...cfg, open: true });
  };

  // Per-amount QR custom amount input & feedback copy state
  const [customQrAmount, setCustomQrAmount] = useState('');
  const [copiedFbId, setCopiedFbId] = useState<string | null>(null);

  // Order detail sub-inputs
  const [newChecklistText, setNewChecklistText] = useState('');
  const [newChecklistTrack, setNewChecklistTrack] = useState<'audio' | 'video' | 'general'>('audio');
  const [newDelivLabel, setNewDelivLabel] = useState('');
  const [newDelivUrl, setNewDelivUrl] = useState('');
  const [draftVersionSlot, setDraftVersionSlot] = useState<1 | 2 | 3>(1);
  const [draftLyricsInput, setDraftLyricsInput] = useState('');
  const [receiptOrder, setReceiptOrder] = useState<StudioOrder | null>(null);
  const [copiedClientLink, setCopiedClientLink] = useState(false);

  // Quick manual order modal state
  const [moTitle, setMoTitle] = useState('');
  const [moClient, setMoClient] = useState('');
  const [moContact, setMoContact] = useState('');
  const [moJobType, setMoJobType] = useState<JobType>('music_and_video');
  const [moCategory, setMoCategory] = useState<ContentCategory>('kids_learning');
  const [moBudget, setMoBudget] = useState('1090');
  const [moDeadline, setMoDeadline] = useState('');
  const [moBrief, setMoBrief] = useState('');

  // New portfolio item state
  const [pfTitle, setPfTitle] = useState('');
  const [pfCategory, setPfCategory] = useState<ContentCategory>('kids_learning');
  const [pfJobType, setPfJobType] = useState<JobType>('music_and_video');
  const [pfDuration, setPfDuration] = useState('02:30');
  const [pfMediaUrl, setPfMediaUrl] = useState('');
  const [pfAudioUrl, setPfAudioUrl] = useState('');
  const [pfVideoUrl, setPfVideoUrl] = useState('');
  const [pfStyleGroup, setPfStyleGroup] = useState(PORTFOLIO_STYLE_GROUPS[0]);
  const [pfChannelName, setPfChannelName] = useState('');
  const [pfDescription, setPfDescription] = useState('');
  const [pfTags, setPfTags] = useState('');
  const [pfGradient, setPfGradient] = useState(GRADIENT_CHOICES[0].value);

  // New channel state
  const [chName, setChName] = useState('');
  const [chPlatform, setChPlatform] = useState<CreatorChannel['platform']>('YouTube');
  const [chHandle, setChHandle] = useState('');
  const [chUrl, setChUrl] = useState('');
  const [chDesc, setChDesc] = useState('');
  const [chHighlight, setChHighlight] = useState('');

  // Admin management state
  const [admName, setAdmName] = useState('');
  const [admUsername, setAdmUsername] = useState('');
  const [admPin, setAdmPin] = useState('');
  const [admRole, setAdmRole] = useState<'owner' | 'staff'>('staff');
  const [admMessage, setAdmMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [editingPinId, setEditingPinId] = useState<string | null>(null);
  const [editingPinValue, setEditingPinValue] = useState('');

  // Contact channel form state
  const [ctPlatform, setCtPlatform] = useState<ContactChannel['platform']>('LINE');
  const [ctLabel, setCtLabel] = useState('');
  const [ctValue, setCtValue] = useState('');
  const [ctUrl, setCtUrl] = useState('');
  const [newGiftTheme, setNewGiftTheme] = useState('');
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Import status message
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  if (!currentAdmin) {
    return <AdminLoginGate onBackToStorefront={onBackToStorefront} />;
  }

  const selectedOrder: StudioOrder | undefined = data.orders.find(
    (o) => o.id === selectedOrderId
  );

  // Stats (full payment only — no deposit)
  const totalRevenue = data.orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + (o.paidAmount ?? o.budget), 0);
  const newCount = data.orders.filter((o) => o.status === 'new').length;
  const pendingSlipOrders = data.orders.filter(
    (o) => o.paymentStatus === 'pending_verification'
  );
  const activeCount = data.orders.filter(
    (o) => o.status === 'in_production' || o.status === 'quoting'
  ).length;
  const reviewCount = data.orders.filter((o) => o.status === 'review').length;

  const filteredOrders = data.orders.filter((o) => {
    if (statusQuickFilter === 'new' && o.status !== 'new') return false;
    if (statusQuickFilter === 'active' && o.status !== 'in_production' && o.status !== 'quoting')
      return false;
    if (statusQuickFilter === 'review' && o.status !== 'review') return false;
    if (filterJobType !== 'all' && o.jobType !== filterJobType) return false;
    if (filterCategory !== 'all' && o.category !== filterCategory) return false;
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      return (
        o.id.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Collect all unique price amounts from rate table + extra revision fees (300, 500)
  const allRateAmounts = Array.from(
    new Set<number>([
      300,
      500,
      ...Object.values(data.profile.categoryRates).flatMap((jtMap) =>
        Object.values(jtMap).flatMap((t) => [t.short, t.full])
      ),
      ...Object.keys(data.profile.paymentConfig.qrCodesByAmount ?? {})
        .map((k) => Number(k))
        .filter((n) => !Number.isNaN(n) && n > 0),
    ])
  ).sort((a, b) => a - b);

  const handleUploadQrForAmount = async (
    amountKey: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 700);
      setQrCodeForAmount(amountKey, dataUrl);
    } catch {
      setBackupMessage('ไม่สามารถอ่านไฟล์ QR Code ได้');
    }
  };

  const handleCreateManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moTitle.trim() || !moClient.trim()) return;
    const created = createOrder({
      title: moTitle.trim(),
      clientName: moClient.trim(),
      clientContact: moContact.trim() || '-',
      jobType: moJobType,
      category: moCategory,
      budget: Number(moBudget) || 0,
      deadline: moDeadline || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      moodAndStyle: '',
      brief: moBrief.trim() || 'รับงานผ่านช่องทางแชท',
      referenceUrl: '',
    });
    setShowNewOrderModal(false);
    setMoTitle('');
    setMoClient('');
    setMoContact('');
    setMoBrief('');
    setSelectedOrderId(created.id);
  };

  const handleAddChecklist = () => {
    if (!selectedOrder || !newChecklistText.trim()) return;
    updateOrder(selectedOrder.id, {
      checklist: [
        ...selectedOrder.checklist,
        {
          id: `chk-${Date.now()}`,
          label: newChecklistText.trim(),
          track: newChecklistTrack,
          done: false,
        },
      ],
    });
    setNewChecklistText('');
  };

  const handleAddDeliverable = () => {
    if (!selectedOrder || !newDelivLabel.trim() || !newDelivUrl.trim()) return;
    updateOrder(selectedOrder.id, {
      deliverables: [
        ...selectedOrder.deliverables,
        {
          id: `del-${Date.now()}`,
          label: newDelivLabel.trim(),
          url: newDelivUrl.trim(),
          type: 'other',
        },
      ],
    });
    setNewDelivLabel('');
    setNewDelivUrl('');
  };

  const handleAddPortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pfTitle.trim()) return;
    const presetMap: Record<ContentCategory, PortfolioItem['previewPreset']> = {
      kids_learning: 'kids',
      lullaby: 'lullaby',
      love_family: 'love',
      story_song: 'story',
      brand_jingle: 'brand',
    };
    addPortfolioItem({
      title: pfTitle.trim(),
      category: pfCategory,
      jobType: pfJobType,
      duration: pfDuration.trim() || '02:00',
      coverUrl: '',
      accentGradient: pfGradient,
      mediaUrl: pfMediaUrl.trim(),
      audioUrl: pfAudioUrl.trim() || undefined,
      videoUrl: pfVideoUrl.trim() || undefined,
      styleGroup: pfStyleGroup,
      channelName: pfChannelName.trim() || data.profile.studioName,
      description: pfDescription.trim() || 'ตัวอย่างผลงานจากสตูดิโอ',
      featured: true,
      tags: pfTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      previewPreset: presetMap[pfCategory],
    });
    setPfTitle('');
    setPfMediaUrl('');
    setPfAudioUrl('');
    setPfVideoUrl('');
    setPfDescription('');
    setPfTags('');
  };

  const handlePublishLyricDraft = () => {
    if (!selectedOrder || !draftLyricsInput.trim()) return;
    const labels: Record<1 | 2 | 3, string> = {
      1: 'แบบที่ 1 (ต้นฉบับ)',
      2: 'แบบแก้ครั้งที่ 1',
      3: 'แบบแก้ครั้งที่ 2',
    };
    const existing = selectedOrder.lyricDrafts ?? [];
    const filtered = existing.filter((d) => d.version !== draftVersionSlot);
    const updated = [
      ...filtered,
      {
        version: draftVersionSlot,
        label: labels[draftVersionSlot],
        lyrics: draftLyricsInput.trim(),
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    ].sort((a, b) => a.version - b.version);

    updateOrder(selectedOrder.id, {
      lyricDrafts: updated,
      lyricsOrScript: draftLyricsInput.trim(),
      status: selectedOrder.status === 'in_production' ? 'review' : selectedOrder.status,
    });
    setDraftLyricsInput('');
  };

  const handleCopyPrivateClientLink = (orderId: string) => {
    const url = `${window.location.origin}${window.location.pathname}?track=${orderId}`;
    navigator.clipboard?.writeText(url);
    setCopiedClientLink(true);
    setTimeout(() => setCopiedClientLink(false), 2000);
  };

  const handleAddChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chName.trim() || !chUrl.trim()) return;
    addChannel({
      name: chName.trim(),
      platform: chPlatform,
      handle: chHandle.trim() || chName.trim(),
      url: chUrl.trim(),
      description: chDesc.trim() || 'ช่องเผยแพร่ผลงานของสตูดิโอ',
      highlight: chHighlight.trim() || 'ติดตามผลงานใหม่ได้ที่นี่',
      color: 'from-violet-600 to-fuchsia-500',
    });
    setChName('');
    setChHandle('');
    setChUrl('');
    setChDesc('');
    setChHighlight('');
  };

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addAdmin({
      name: admName,
      username: admUsername,
      pin: admPin,
      role: admRole,
    });
    if (res.ok) {
      setAdmMessage({ type: 'ok', text: `เพิ่มแอดมิน "${admName.trim()}" เรียบร้อยแล้ว!` });
      setAdmName('');
      setAdmUsername('');
      setAdmPin('');
      setAdmRole('staff');
    } else {
      setAdmMessage({ type: 'err', text: res.error || 'ไม่สามารถเพิ่มแอดมินได้' });
    }
  };

  const handleSaveNewPin = (id: string) => {
    const clean = editingPinValue.trim();
    if (clean.length < 4) {
      setAdmMessage({ type: 'err', text: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' });
      return;
    }
    updateAdmin(id, { pin: clean });
    setEditingPinId(null);
    setEditingPinValue('');
    setAdmMessage({ type: 'ok', text: 'เปลี่ยนรหัสผ่านแอดมินเรียบร้อยแล้ว!' });
  };

  const handleDeleteAdmin = (id: string) => {
    const res = deleteAdmin(id);
    if (!res.ok) {
      setAdmMessage({ type: 'err', text: res.error || 'ไม่สามารถลบแอดมินได้' });
    } else {
      setAdmMessage({ type: 'ok', text: 'ลบสิทธิ์แอดมินเรียบร้อยแล้ว' });
    }
  };

  const handleUploadQrCode = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 700);
      updatePaymentConfig({ qrCodeUrl: dataUrl });
    } catch {
      setBackupMessage('ไม่สามารถอ่านไฟล์ QR Code ได้');
    }
  };

  const handleAddContactChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ctValue.trim()) return;
    addContactChannel({
      platform: ctPlatform,
      label: ctLabel.trim() || ctPlatform,
      value: ctValue.trim(),
      url: ctUrl.trim() || (ctPlatform === 'Phone' ? `tel:${ctValue.trim()}` : ctPlatform === 'Email' ? `mailto:${ctValue.trim()}` : '#'),
    });
    setCtLabel('');
    setCtValue('');
    setCtUrl('');
  };

  const handleCopyOrderSummary = (order: StudioOrder) => {
    const summary = [
      `📌 ออเดอร์ ${order.id}: ${order.title}`,
      `👤 ลูกค้า: ${order.clientName}`,
      `📞 ช่องทางติดต่อ: ${order.clientContact}`,
      `🎵 ประเภทงาน: ${JOB_TYPE_META[order.jobType].label} (${CATEGORY_META[order.category].shortLabel}${order.subCategory ? ` • ${order.subCategory}` : ''})`,
      `🎸 แนวเพลงที่ต้องการ: ${order.musicGenre || '-'}`,
      `🎤 สไตล์เสียงร้อง: ${order.vocalStyle || '-'}`,
      `📄 รูปแบบการใช้งาน: ${order.usageRights || '-'}`,
      `💰 งบ/ยอดชำระ: ฿${order.budget.toLocaleString()} (${PAYMENT_STATUS_META[order.paymentStatus].label})`,
      `📅 กำหนดส่ง: ${order.deadline}`,
      `📐 ขนาดวิดีโอ: ${order.videoSize || '-'} (${order.includeSubtitles === false ? 'ไม่ใส่ซับไตเติ้ล' : 'ใส่ซับไตเติ้ล'})`,
      `📦 ช่องทางส่งมอบงาน: ${order.deliveryChannel || '-'}`,
      `🏷️ ชื่อสำคัญในเพลง: ${order.keyNames || '-'}`,
      `💬 ประโยคเด็ด/คำสำคัญ: ${order.keyPhrases || '-'}`,
      `🚫 สิ่งที่ไม่ต้องการ: ${order.avoidNotes || '-'}`,
      `🎨 แนวภาพ/ฉากการ์ตูน: ${order.visualDirection || '-'}${order.useSelfPhotoForCartoon ? ' (แนบรูปต้นแบบหน้าคนในหลังบ้าน)' : ''}`,
      `✨ สไตล์/อารมณ์: ${order.moodAndStyle || '-'}`,
      `🎧 ตัวอย่างเพลงที่อยากได้: ${order.referenceUrl || '-'}`,
      `📝 รายละเอียดบรีฟ:\n${order.brief}`,
    ].join('\n');
    navigator.clipboard?.writeText(summary);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importJson(String(reader.result || ''));
      setBackupMessage(res.ok ? 'นำเข้าข้อมูลสำรองสำเร็จแล้ว!' : res.error || 'เกิดข้อผิดพลาด');
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header + Mascot Banner */}
      <div className="storybook-card relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl p-5">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0">
            <img
              src="./mascot-cover.jpg"
              alt="Daily Studio"
              className="h-14 w-14 rounded-2xl border-2 border-purple-300 object-cover object-top shadow-md"
            />
            <SparkleDoodle className="absolute -right-2 -top-2 h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-indigo-950 sm:text-3xl">
                ระบบหลังบ้าน {data.profile.studioName}
              </h1>
              <SaturnDoodle className="hidden h-7 w-9 sm:block" />
              <CrescentMoonDoodle className="hidden h-6 w-6 sm:block" />
            </div>
            <p className="mt-0.5 text-sm text-slate-600">
              ผู้ใช้งานปัจจุบัน:{' '}
              <strong className="text-purple-700">{currentAdmin.name}</strong> (
              {currentAdmin.role === 'owner' ? 'เจ้าของสตูดิโอ' : 'ทีมงานแอดมิน'})
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                  cloudStatus === 'online'
                    ? 'bg-emerald-100 text-emerald-700'
                    : cloudStatus === 'saving'
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Cloud className="h-3.5 w-3.5" />
                {cloudStatus === 'online'
                  ? `ซิงก์ออนไลน์ทุกอุปกรณ์แล้ว${lastSyncedAt ? ` (${lastSyncedAt})` : ''}`
                  : cloudStatus === 'saving'
                    ? 'กำลังบันทึกขึ้นคลาวด์...'
                    : 'โหมดทดสอบในเครื่อง'}
              </span>
              <button
                type="button"
                onClick={() => void refreshFromCloud()}
                className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 font-bold text-purple-700 hover:bg-purple-100"
              >
                <RefreshCw className="h-3 w-3" />
                <span>รีเฟรชข้อมูลล่าสุด</span>
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowNewOrderModal(true)}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-purple-500/20 transition hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" />
          <span>เพิ่มออเดอร์ใหม่ (จากแชท/LINE)</span>
        </button>
      </div>

      {/* PENDING SLIP VERIFICATION ALERT BANNER */}
      {pendingSlipOrders.length > 0 && (
        <div className="mt-5 rounded-3xl border-2 border-sky-300 bg-gradient-to-r from-sky-50 via-violet-50 to-pink-50 p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-md">
                <BellRing className="h-5 w-5 animate-bounce" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-indigo-950">
                  มีลูกค้าแนบสลิปโอนเงินรอคุณกดยืนยัน ({pendingSlipOrders.length} รายการ)
                </h2>
                <p className="text-xs text-slate-600">
                  กดตรวจสอบสลิป บรีฟงาน ลิงก์ตัวอย่าง และช่องทางติดต่อ แล้วกดยืนยันเพื่อเริ่มทำงานทันที
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {pendingSlipOrders.map((order) => {
              const paidAmt = order.paidAmount ?? order.budget;
              const isExactMatch = paidAmt === order.budget;
              return (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-white p-3 shadow-xs"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-mono font-bold text-violet-700">{order.id}</span>
                      <span className="font-bold text-emerald-700">
                        • ต้องโอน ฿{order.budget.toLocaleString()}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isExactMatch
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isExactMatch
                          ? '✓ ยอดตรง'
                          : `แจ้งโอน ฿${paidAmt.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="truncate font-display text-sm font-bold text-slate-900">
                      {order.title}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {order.clientName} ({order.clientContact})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrderId(order.id)}
                    className="shrink-0 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
                  >
                    ตรวจสลิป &amp; ยืนยัน
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* KPI Cards (Clickable to inspect orders in each status!) */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            setActiveTab('orders');
            setStatusQuickFilter((prev) => (prev === 'new' ? 'all' : 'new'));
          }}
          className={`rounded-2xl border bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            activeTab === 'orders' && statusQuickFilter === 'new'
              ? 'border-blue-500 ring-2 ring-blue-500/20'
              : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>บรีฟใหม่รอตอบรับ</span>
            <span className="text-[10px] font-bold text-blue-600">กดดูรายการ →</span>
          </div>
          <div className="font-display mt-1 flex items-baseline gap-2 text-3xl font-bold text-blue-600">
            {newCount}
            <span className="text-xs font-medium text-slate-400">งาน</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('orders');
            setStatusQuickFilter((prev) => (prev === 'active' ? 'all' : 'active'));
          }}
          className={`rounded-2xl border bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            activeTab === 'orders' && statusQuickFilter === 'active'
              ? 'border-violet-500 ring-2 ring-violet-500/20'
              : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>กำลังผลิต / รอตรวจสลิป</span>
            <span className="text-[10px] font-bold text-violet-600">กดดูรายการ →</span>
          </div>
          <div className="font-display mt-1 flex items-baseline gap-2 text-3xl font-bold text-violet-600">
            {activeCount}
            <span className="text-xs font-medium text-slate-400">งาน</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('orders');
            setStatusQuickFilter((prev) => (prev === 'review' ? 'all' : 'review'));
          }}
          className={`rounded-2xl border bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            activeTab === 'orders' && statusQuickFilter === 'review'
              ? 'border-fuchsia-500 ring-2 ring-fuchsia-500/20'
              : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>รอลูกค้าตรวจดราฟต์</span>
            <span className="text-[10px] font-bold text-fuchsia-600">กดดูรายการ →</span>
          </div>
          <div className="font-display mt-1 flex items-baseline gap-2 text-3xl font-bold text-fuchsia-600">
            {reviewCount}
            <span className="text-xs font-medium text-slate-400">งาน</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`rounded-2xl border bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            activeTab === 'reports'
              ? 'border-emerald-500 ring-2 ring-emerald-500/20'
              : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>รายรับที่ชำระเต็มจำนวนแล้ว</span>
            <Wallet className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="font-display mt-1 text-3xl font-bold text-emerald-600">
            ฿{totalRevenue.toLocaleString()}
          </div>
        </button>
      </div>

      {/* Admin Left Sidebar + Content Layout (Responsive across Mobile, Tablet, Laptop) */}
      <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="w-full shrink-0 lg:sticky lg:top-20 lg:w-60">
          <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-purple-200/80 bg-white/95 p-2 shadow-xs lg:flex-col lg:overflow-visible">
            <div className="hidden px-2.5 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wider text-purple-600 lg:block">
              เมนูหลังบ้านสตูดิโอ
            </div>
            {(
              [
                { id: 'orders', label: `ออเดอร์ & คิวงาน (${data.orders.length})`, icon: ClipboardList },
                { id: 'reports', label: 'สรุปยอด & รายงาน', icon: BarChart3 },
                { id: 'portfolio', label: `พอร์ตโฟลิโอ (${data.portfolio.length})`, icon: Film },
                { id: 'channels', label: `ช่องผลงาน (${data.channels.length})`, icon: Radio },
                { id: 'feedbacks', label: `ความคิดเห็น (${(data.feedbacks ?? []).length})`, icon: MessageSquareHeart },
                { id: 'admins', label: `จัดการแอดมิน (${data.admins.length})`, icon: Users },
                { id: 'settings', label: 'ตั้งค่าสตูดิโอ & QR', icon: Settings },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition sm:text-sm lg:w-full ${
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-purple-50 hover:text-violet-700'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* TAB 1: ORDERS & PRODUCTION */}
          {activeTab === 'orders' && (
            <div>
          {statusQuickFilter !== 'all' && (
            <div className="mb-3 flex items-center justify-between rounded-2xl border border-purple-200 bg-purple-50/70 px-4 py-2 text-xs font-bold text-purple-900">
              <span>
                กำลังกรองเฉพาะหมวด:{' '}
                {statusQuickFilter === 'new'
                  ? 'บรีฟใหม่รอตอบรับ'
                  : statusQuickFilter === 'active'
                    ? 'กำลังผลิต / รอตรวจสลิป'
                    : 'รอลูกค้าตรวจดราฟต์'}
              </span>
              <button
                type="button"
                onClick={() => setStatusQuickFilter('all')}
                className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-purple-700 shadow-xs hover:bg-purple-100"
              >
                แสดงทั้งหมด
              </button>
            </div>
          )}
          {/* Filters toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="ค้นหารหัส ชื่องาน หรือชื่อลูกค้า..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-violet-500 focus:bg-white sm:text-sm"
                />
              </div>

              <select
                value={filterJobType}
                onChange={(e) => setFilterJobType(e.target.value as JobType | 'all')}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-violet-500"
              >
                <option value="all">ทุกประเภทงาน</option>
                <option value="music_only">เฉพาะเพลง (ไม่มีวิดีโอ)</option>
                <option value="music_and_video">เพลง + วิดีโอเพลง (มีวิดีโอ)</option>
                <option value="video_only">เฉพาะวิดีโอเพลง (มีเพลงแล้ว)</option>
              </select>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as ContentCategory | 'all')}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-violet-500"
              >
                <option value="all">ทุกหมวดหมู่</option>
                {(Object.keys(CATEGORY_META) as ContentCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                <span>รายการ</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                  viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <FolderKanban className="h-3.5 w-3.5" />
                <span>บอร์ดคิวงาน</span>
              </button>
            </div>
          </div>

          {/* LIST VIEW */}
          {viewMode === 'list' ? (
            <div className="mt-4 space-y-3">
              {filteredOrders.map((order) => {
                const doneCount = order.checklist.filter((c) => c.done).length;
                const progress = order.checklist.length
                  ? Math.round((doneCount / order.checklist.length) * 100)
                  : 0;
                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-violet-300 hover:shadow-md sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-violet-700">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              JOB_TYPE_META[order.jobType].badgeClass
                            }`}
                          >
                            {JOB_TYPE_META[order.jobType].shortLabel}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              CATEGORY_META[order.category].badgeClass
                            }`}
                          >
                            {CATEGORY_META[order.category].shortLabel}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                              ORDER_STATUS_META[order.status].colorClass
                            }`}
                          >
                            {ORDER_STATUS_META[order.status].label}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-violet-700 sm:text-lg">
                          {order.title}
                        </h3>
                        <div className="text-xs text-slate-500">
                          ลูกค้า: <strong className="text-slate-700">{order.clientName}</strong> ({order.clientContact}) • กำหนดส่ง:{' '}
                          <strong className="text-slate-700">{order.deadline}</strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-5 md:justify-end">
                        <div className="w-32">
                          <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                            <span>ความคืบหน้า</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-display text-base font-bold text-slate-900">
                            ฿{order.budget.toLocaleString()}
                          </div>
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              PAYMENT_STATUS_META[order.paymentStatus].colorClass
                            }`}
                          >
                            {PAYMENT_STATUS_META[order.paymentStatus].label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredOrders.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  ไม่พบออเดอร์ที่ตรงกับเงื่อนไขการค้นหา
                </div>
              )}
            </div>
          ) : (
            /* KANBAN BOARD VIEW */
            <div className="mt-4 grid gap-4 overflow-x-auto pb-4 lg:grid-cols-5">
              {STATUS_COLUMNS.map((status) => {
                const colOrders = filteredOrders.filter((o) => o.status === status);
                return (
                  <div
                    key={status}
                    className="flex min-w-[230px] flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${ORDER_STATUS_META[status].colorClass}`}
                      >
                        {ORDER_STATUS_META[status].label}
                      </span>
                      <span className="text-xs font-bold text-slate-400">{colOrders.length}</span>
                    </div>
                    <div className="space-y-2.5">
                      {colOrders.map((order) => (
                        <button
                          key={order.id}
                          type="button"
                          onClick={() => setSelectedOrderId(order.id)}
                          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-left shadow-xs transition hover:border-violet-400 hover:shadow"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-mono font-bold text-violet-700">{order.id}</span>
                            <span className="font-semibold text-slate-600">
                              ฿{order.budget.toLocaleString()}
                            </span>
                          </div>
                          <div className="font-display mt-1.5 text-sm font-bold text-slate-900">
                            {order.title}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">{order.clientName}</div>
                          <div className="mt-2 flex flex-wrap gap-1">
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                                JOB_TYPE_META[order.jobType].badgeClass
                              }`}
                            >
                              {JOB_TYPE_META[order.jobType].shortLabel}
                            </span>
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                                CATEGORY_META[order.category].badgeClass
                              }`}
                            >
                              {CATEGORY_META[order.category].shortLabel}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 1.5: REPORTS & SALES SUMMARY */}
      {activeTab === 'reports' && (
        <AdminReports
          orders={data.orders}
          onSelectOrder={(orderId) => setSelectedOrderId(orderId)}
        />
      )}

      {/* TAB 2: PORTFOLIO MANAGER */}
      {activeTab === 'portfolio' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddPortfolio}
            className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">
              เพิ่มผลงานลงหน้าร้าน
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่อผลงาน *</label>
              <input
                type="text"
                required
                value={pfTitle}
                onChange={(e) => setPfTitle(e.target.value)}
                placeholder="เช่น เพลงกล่อมเด็ก ดวงดาวสีทอง"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ประเภทงาน</label>
                <select
                  value={pfJobType}
                  onChange={(e) => setPfJobType(e.target.value as JobType)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                >
                  <option value="music_only">เฉพาะเพลง</option>
                  <option value="video_only">เฉพาะวิดีโอกราฟิก</option>
                  <option value="music_and_video">เพลง + วิดีโอ</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">หมวดหมู่</label>
                <select
                  value={pfCategory}
                  onChange={(e) => setPfCategory(e.target.value as ContentCategory)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                >
                  {(Object.keys(CATEGORY_META) as ContentCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_META[cat].shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ความยาว</label>
                <input
                  type="text"
                  value={pfDuration}
                  onChange={(e) => setPfDuration(e.target.value)}
                  placeholder="02:30"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่อช่องที่เผยแพร่</label>
                <input
                  type="text"
                  value={pfChannelName}
                  onChange={(e) => setPfChannelName(e.target.value)}
                  placeholder="เช่น ช่อง YouTube ของเรา"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                สไตล์อารมณ์เพลง (สำหรับตัวกรองหน้าร้าน)
              </label>
              <select
                value={pfStyleGroup}
                onChange={(e) => setPfStyleGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              >
                {PORTFOLIO_STYLE_GROUPS.map((sg) => (
                  <option key={sg} value={sg}>
                    {sg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                ลิงก์ผลงาน YouTube / TikTok / Spotify (ลิงก์ YouTube เล่นคลิปบนเว็บได้ทันที!)
              </label>
              <input
                type="url"
                value={pfMediaUrl}
                onChange={(e) => setPfMediaUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  ลิงก์ไฟล์เสียงตรง (MP3/WAV Player)
                </label>
                <input
                  type="url"
                  value={pfAudioUrl}
                  onChange={(e) => setPfAudioUrl(e.target.value)}
                  placeholder="https://.../song.mp3"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  ลิงก์ไฟล์วิดีโอตรง (MP4 Player)
                </label>
                <input
                  type="url"
                  value={pfVideoUrl}
                  onChange={(e) => setPfVideoUrl(e.target.value)}
                  placeholder="https://.../mv.mp4"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">คำอธิบายสั้นๆ</label>
              <textarea
                rows={3}
                value={pfDescription}
                onChange={(e) => setPfDescription(e.target.value)}
                placeholder="เล่าจุดเด่นของเพลงหรือวิดีโอกราฟิกชิ้นนี้..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                แฮชแท็ก (คั่นด้วยเครื่องหมายจุลภาค ,)
              </label>
              <input
                type="text"
                value={pfTags}
                onChange={(e) => setPfTags(e.target.value)}
                placeholder="เพลงเด็ก, การ์ตูน 2D, คาราโอเกะ"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">ธีมสีการ์ด</label>
              <div className="flex flex-wrap gap-2">
                {GRADIENT_CHOICES.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setPfGradient(g.value)}
                    className={`h-7 w-11 rounded-lg bg-gradient-to-r ${g.value} ${
                      pfGradient === g.value ? 'ring-2 ring-slate-900 ring-offset-2' : ''
                    }`}
                    title={g.label}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-600"
            >
              + เพิ่มผลงานขึ้นหน้าร้านทันที
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {data.portfolio.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br ${item.accentGradient}`}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          JOB_TYPE_META[item.jobType].badgeClass
                        }`}
                      >
                        {JOB_TYPE_META[item.jobType].shortLabel}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          CATEGORY_META[item.category].badgeClass
                        }`}
                      >
                        {CATEGORY_META[item.category].shortLabel}
                      </span>
                    </div>
                    <h3 className="font-display mt-1 text-sm font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <div className="text-xs text-slate-500">
                      {item.channelName} • {item.duration}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    askConfirm({
                      title: 'ยืนยันการลบตัวอย่างผลงาน?',
                      description: `ต้องการลบ "${item.title}" ออกจากหน้าพอร์ตโฟลิโอใช่หรือไม่?`,
                      confirmLabel: 'ยืนยันลบผลงาน',
                      onConfirm: () => deletePortfolioItem(item.id),
                    })
                  }
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  title="ลบผลงาน"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CHANNELS MANAGER */}
      {activeTab === 'channels' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddChannel}
            className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">
              เพิ่มช่องผลงานของคุณ
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่อช่อง *</label>
              <input
                type="text"
                required
                value={chName}
                onChange={(e) => setChName(e.target.value)}
                placeholder="เช่น ช่องนิทานก่อนนอนของฉัน"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">แพลตฟอร์ม</label>
                <select
                  value={chPlatform}
                  onChange={(e) => setChPlatform(e.target.value as CreatorChannel['platform'])}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                >
                  <option value="YouTube">YouTube</option>
                  <option value="TikTok">TikTok</option>
                  <option value="Spotify">Spotify</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Instagram">Instagram</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Handle / @ชื่อช่อง</label>
                <input
                  type="text"
                  value={chHandle}
                  onChange={(e) => setChHandle(e.target.value)}
                  placeholder="@mychannel"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">ลิงก์ช่อง *</label>
              <input
                type="url"
                required
                value={chUrl}
                onChange={(e) => setChUrl(e.target.value)}
                placeholder="https://youtube.com/@..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">จุดเด่นสั้นๆ</label>
              <input
                type="text"
                value={chHighlight}
                onChange={(e) => setChHighlight(e.target.value)}
                placeholder="เช่น รวมเพลงเด็กกว่า 50 เพลง"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">คำอธิบายช่อง</label>
              <textarea
                rows={2}
                value={chDesc}
                onChange={(e) => setChDesc(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-600"
            >
              + เพิ่มช่องผลงานขึ้นหน้าร้าน
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {data.channels.map((ch) => (
              <div
                key={ch.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {ch.platform}
                    </span>
                    <span className="text-xs text-slate-500">{ch.handle}</span>
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-slate-900">
                    {ch.name}
                  </h3>
                  <a
                    href={ch.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-violet-600 hover:underline"
                  >
                    <span>{ch.url}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    askConfirm({
                      title: 'ยืนยันการลบช่องผลงาน?',
                      description: `ต้องการลบช่อง "${ch.name}" ออกจากหน้าร้านใช่หรือไม่?`,
                      confirmLabel: 'ยืนยันลบช่อง',
                      onConfirm: () => deleteChannel(ch.id),
                    })
                  }
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  title="ลบช่อง"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3.5: PRIVATE CLIENT FEEDBACKS (ADMIN-ONLY + 1-CLICK COPY) */}
      {activeTab === 'feedbacks' && (
        <div className="mt-6 space-y-4">
          <div className="rounded-3xl border border-purple-200/80 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
                  <MessageSquareHeart className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-indigo-950">
                    กล่องรับความคิดเห็นเพื่อปรับปรุงเว็บ (เห็นเฉพาะหลังบ้านเท่านั้น)
                  </h2>
                  <p className="text-xs text-slate-500">
                    กดปุ่ม "คัดลอกข้อความ" เพื่อนำไปปรับปรุงหรือพัฒนาเว็บไซต์ให้ดียิ่งขึ้นได้ทันที
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                ทั้งหมด {(data.feedbacks ?? []).length} ข้อความ
              </span>
            </div>

            {(data.feedbacks ?? []).length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-purple-200 bg-purple-50/30 p-8 text-center text-sm text-slate-500">
                ยังไม่มีความคิดเห็นเข้ามา — ลูกค้าสามารถส่งข้อเสนอแนะได้จากเมนู "ส่งความคิดเห็น" บนหน้าร้าน
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {(data.feedbacks ?? []).map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-2xl border border-purple-100 bg-purple-50/30 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-bold text-violet-700">
                          {fb.topic}
                        </span>
                        <span className="text-xs font-bold text-slate-800">{fb.senderName}</span>
                        <span className="text-[11px] text-slate-400">• {fb.createdAt}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const txt = `[${fb.topic}] จาก ${fb.senderName} (${fb.createdAt}):\n${fb.message}`;
                            navigator.clipboard?.writeText(txt);
                            setCopiedFbId(fb.id);
                            setTimeout(() => setCopiedFbId(null), 2000);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-700"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>{copiedFbId === fb.id ? 'คัดลอกแล้ว!' : 'คัดลอกข้อความ'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            askConfirm({
                              title: 'ยืนยันลบข้อความความคิดเห็น?',
                              description: 'ต้องการลบข้อเสนอแนะนี้ใช่หรือไม่?',
                              confirmLabel: 'ยืนยันลบ',
                              onConfirm: () => deleteFeedback(fb.id),
                            })
                          }
                          className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                      {fb.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ADMIN MANAGEMENT */}
      {activeTab === 'admins' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddAdmin}
            className="space-y-4 rounded-3xl border border-purple-200/80 bg-white p-6 shadow-xs lg:col-span-5"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-indigo-950">
                  เพิ่มแอดมินใหม่
                </h2>
                <p className="text-xs text-slate-500">
                  เพิ่มทีมงานช่วยรับออเดอร์หรืออัปเดตคิวงานได้เอง
                </p>
              </div>
            </div>

            {admMessage && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                  admMessage.type === 'ok'
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {admMessage.text}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                ชื่อแอดมิน *
              </label>
              <input
                type="text"
                required
                value={admName}
                onChange={(e) => setAdmName(e.target.value)}
                placeholder="เช่น แอดมินฟีน / แอดมินน้องมินต์"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  ชื่อผู้ใช้ (Username) *
                </label>
                <input
                  type="text"
                  required
                  value={admUsername}
                  onChange={(e) => setAdmUsername(e.target.value)}
                  placeholder="เช่น mint"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  รหัสผ่าน / PIN *
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={admPin}
                  onChange={(e) => setAdmPin(e.target.value)}
                  placeholder="อย่างน้อย 4 ตัว"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                บทบาทหน้าที่
              </label>
              <select
                value={admRole}
                onChange={(e) => setAdmRole(e.target.value as 'owner' | 'staff')}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
              >
                <option value="staff">แอดมินทีมงาน (Staff)</option>
                <option value="owner">เจ้าของสตูดิโอ (Owner)</option>
              </select>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <UserPlus className="h-4 w-4" />
              <span>บันทึกเพิ่มแอดมิน</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <div className="rounded-2xl border border-purple-200/70 bg-purple-50/70 p-4 text-xs text-purple-900">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="h-4 w-4 text-purple-600" />
                <span>รายชื่อแอดมินทั้งหมด ({data.admins.length} คน)</span>
              </div>
              <p className="mt-1 text-purple-700">
                แนะนำให้เปลี่ยนรหัสผ่านเริ่มต้น (<span className="font-mono font-bold">1234</span>) เป็นรหัสส่วนตัวของคุณก่อนแชร์เว็บให้ลูกค้าครับ
              </p>
            </div>

            {data.admins.map((adm) => {
              const isSelf = adm.id === currentAdmin.id;
              const isEditing = editingPinId === adm.id;
              return (
                <div
                  key={adm.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-indigo-950">
                          {adm.name}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            adm.role === 'owner'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {adm.role === 'owner' ? 'Owner' : 'Staff'}
                        </span>
                        {isSelf && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            กำลังใช้งานอยู่
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        Username: <span className="font-mono font-semibold text-slate-700">{adm.username}</span> • รหัสผ่าน:{' '}
                        <span className="font-mono font-semibold text-slate-700">
                          {'•'.repeat(Math.max(4, adm.pin.length))}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPinId(isEditing ? null : adm.id);
                          setEditingPinValue('');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>เปลี่ยนรหัส</span>
                      </button>
                      {!isSelf && data.admins.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            askConfirm({
                              title: 'ยืนยันลบสิทธิ์แอดมิน?',
                              description: `ต้องการลบบัญชีแอดมิน "${adm.name}" ใช่หรือไม่?`,
                              confirmLabel: 'ยืนยันลบแอดมิน',
                              onConfirm: () => handleDeleteAdmin(adm.id),
                            })
                          }
                          className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="ลบแอดมิน"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                      <input
                        type="text"
                        value={editingPinValue}
                        onChange={(e) => setEditingPinValue(e.target.value)}
                        placeholder="กรอกรหัสผ่านใหม่ (อย่างน้อย 4 ตัว)"
                        className="flex-1 rounded-xl border border-purple-200 px-3 py-1.5 font-mono text-xs outline-none focus:border-violet-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          askConfirm({
                            title: 'ยืนยันบันทึกรหัสผ่านใหม่?',
                            description: `คุณต้องการเปลี่ยนรหัสผ่านของ "${adm.name}" ใช่หรือไม่?`,
                            confirmLabel: 'ยืนยันเปลี่ยนรหัส',
                            danger: false,
                            onConfirm: () => handleSaveNewPin(adm.id),
                          })
                        }
                        className="rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
                      >
                        บันทึกรหัสใหม่
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPinId(null)}
                        className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: STUDIO SETTINGS & BACKUP */}
      {activeTab === 'settings' && (
        <div className="mt-6 space-y-6">
          {/* Payment Bank & QR Code Settings */}
          <div className="rounded-3xl border border-purple-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-indigo-950">
                  ตั้งค่าบัญชีธนาคาร &amp; คิวอาร์โค้ดรับเงิน (แสดงในหน้าสั่งงานทันที)
                </h2>
                <p className="text-xs text-slate-500">
                  ใส่เลขบัญชีและอัปโหลดรูป QR Code เพื่อให้ลูกค้าโอนชำระและแนบสลิปได้ทันที
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-12">
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    ชื่อธนาคาร / พร้อมเพย์
                  </label>
                  <input
                    type="text"
                    value={data.profile.paymentConfig.bankName}
                    onChange={(e) => updatePaymentConfig({ bankName: e.target.value })}
                    placeholder="เช่น ธนาคารกสิกรไทย (KBANK)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    เลขบัญชี / เบอร์พร้อมเพย์
                  </label>
                  <input
                    type="text"
                    value={data.profile.paymentConfig.accountNumber}
                    onChange={(e) => updatePaymentConfig({ accountNumber: e.target.value })}
                    placeholder="012-3-45678-9"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    ชื่อบัญชีรับเงิน
                  </label>
                  <input
                    type="text"
                    value={data.profile.paymentConfig.accountName}
                    onChange={(e) => updatePaymentConfig({ accountName: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    ข้อความแจ้งลูกค้าเรื่องการชำระเงิน
                  </label>
                  <input
                    type="text"
                    value={data.profile.paymentConfig.paymentNote}
                    onChange={(e) => updatePaymentConfig({ paymentNote: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* Main Fallback QR Code (No Fixed Amount) */}
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50/40 p-4 lg:col-span-5">
                <div className="mb-2 text-center">
                  <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
                    QR Code หลัก (แบบไม่ระบุจำนวนเงิน)
                  </span>
                  <p className="mt-1 text-[11px] text-slate-500">
                    ใช้แสดงสำรองอัตโนมัติ เผื่อยอดที่ลูกค้าสั่งยังไม่มี QR แยกตามยอดด้านล่าง
                  </p>
                </div>
                {data.profile.paymentConfig.qrCodeUrl ? (
                  <div className="relative text-center">
                    <img
                      src={data.profile.paymentConfig.qrCodeUrl}
                      alt="QR Code รับเงิน (แบบไม่ระบุจำนวนเงิน)"
                      className="mx-auto max-h-48 rounded-xl border border-purple-200 bg-white p-1.5 shadow-xs"
                    />
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <label className="cursor-pointer rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-600">
                        เปลี่ยนรูป QR สำรอง
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadQrCode}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          askConfirm({
                            title: 'ยืนยันลบรูป QR แบบไม่ระบุจำนวนเงิน?',
                            description: 'ต้องการลบรูป QR Code หลัก (แบบไม่ระบุจำนวนเงิน) ใช่หรือไม่?',
                            confirmLabel: 'ยืนยันลบ QR',
                            onConfirm: () => updatePaymentConfig({ qrCodeUrl: '' }),
                          })
                        }
                        className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        ลบรูป QR
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex w-full cursor-pointer flex-col items-center py-4 text-center">
                    <QrCode className="h-10 w-10 text-purple-500" />
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-violet-700">
                      <ImagePlus className="h-4 w-4" />
                      อัปโหลด QR แบบไม่ระบุจำนวนเงิน
                    </span>
                    <span className="mt-1.5 text-[11px] text-slate-500">
                      รองรับไฟล์ JPG / PNG (ใช้สำรองเมื่อไม่มี QR ตรงยอด)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadQrCode}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* PER-AMOUNT QR CODE GALLERY (สแกนจ่ายตามจำนวนเงินที่เว็บคำนวณได้ทันที) */}
            <div className="mt-6 border-t border-purple-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-indigo-950">
                    อัปโหลดรูป QR Code รับเงินแยกตามยอดราคา (ลูกค้าสแกนจ่ายตรงยอดได้ทันที!)
                  </h3>
                  <p className="text-xs text-slate-500">
                    ระบบจะดึงรูป QR ที่ตรงกับยอดสั่งซื้อหรือค่าแก้ไข (฿300 / ฿500 / ฿800 ฯลฯ) มาแสดงก่อน • หากยอดไหนยังไม่ได้ใส่ ระบบจะสลับไปแสดง <strong>QR แบบไม่ระบุจำนวนเงินด้านบน</strong> ให้อัตโนมัติ
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    value={customQrAmount}
                    onChange={(e) => setCustomQrAmount(e.target.value)}
                    placeholder="เพิ่มยอดเอง เช่น 650"
                    className="w-36 rounded-xl border border-purple-200 px-2.5 py-1.5 text-xs outline-none focus:border-violet-500"
                  />
                  {customQrAmount && Number(customQrAmount) > 0 && (
                    <label className="cursor-pointer rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-700">
                      + อัปโหลด QR ฿{Number(customQrAmount).toLocaleString()}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          handleUploadQrForAmount(customQrAmount, e);
                          setCustomQrAmount('');
                        }}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {allRateAmounts.map((amt) => {
                  const key = String(amt);
                  const qrImg = data.profile.paymentConfig.qrCodesByAmount?.[key];
                  return (
                    <div
                      key={key}
                      className="flex flex-col items-center justify-between rounded-2xl border border-purple-200/80 bg-purple-50/30 p-3 text-center"
                    >
                      <div className="font-display text-sm font-extrabold text-violet-700">
                        ยอด ฿{amt.toLocaleString()}
                      </div>
                      {qrImg ? (
                        <>
                          <img
                            src={qrImg}
                            alt={`QR ฿${amt}`}
                            className="my-2 max-h-28 rounded-lg border border-purple-200 bg-white p-1 object-contain"
                          />
                          <div className="flex gap-1.5">
                            <label className="cursor-pointer rounded-lg bg-slate-900 px-2 py-1 text-[10px] font-bold text-white hover:bg-violet-600">
                              เปลี่ยน
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleUploadQrForAmount(key, e)}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                askConfirm({
                                  title: `ยืนยันลบรูป QR ยอด ฿${amt.toLocaleString()}?`,
                                  description: 'ต้องการลบรูป QR Code สำหรับยอดนี้ใช่หรือไม่?',
                                  confirmLabel: 'ยืนยันลบ QR',
                                  onConfirm: () => removeQrCodeForAmount(key),
                                })
                              }
                              className="rounded-lg bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-600 hover:bg-rose-100"
                            >
                              ลบ
                            </button>
                          </div>
                        </>
                      ) : (
                        <label className="mt-2 flex w-full cursor-pointer flex-col items-center rounded-xl border border-dashed border-purple-300 bg-white py-3 text-[11px] font-semibold text-purple-700 hover:bg-purple-50">
                          <ImagePlus className="mb-1 h-4 w-4" />
                          <span>ใส่รูป QR</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadQrForAmount(key, e)}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Multi-Channel Contact Manager */}
          <div className="rounded-3xl border border-purple-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-indigo-950">
                  จัดการช่องทางการติดต่อหลายช่องทาง (แสดงในส่วน "ติดต่อเรา" หน้าร้าน)
                </h2>
                <p className="text-xs text-slate-500">
                  เพิ่ม LINE, Facebook, TikTok, Instagram, เบอร์โทร หรืออีเมล เพื่อให้ลูกค้าเลือกติดต่อได้หลายช่องทาง
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-12">
              <form onSubmit={handleAddContactChannel} className="space-y-3 lg:col-span-5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">ช่องทาง</label>
                    <select
                      value={ctPlatform}
                      onChange={(e) => setCtPlatform(e.target.value as ContactChannel['platform'])}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                    >
                      <option value="LINE">LINE</option>
                      <option value="Facebook">Facebook</option>
                      <option value="Instagram">Instagram</option>
                      <option value="TikTok">TikTok</option>
                      <option value="Phone">เบอร์โทรศัพท์</option>
                      <option value="Email">อีเมล</option>
                      <option value="Website">เว็บไซต์อื่นๆ</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่อเรียกสั้นๆ</label>
                    <input
                      type="text"
                      value={ctLabel}
                      onChange={(e) => setCtLabel(e.target.value)}
                      placeholder="เช่น LINE OA / ทักแชทเพจ"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    ไอดี / เบอร์โทร / ชื่อเพจที่แสดง *
                  </label>
                  <input
                    type="text"
                    required
                    value={ctValue}
                    onChange={(e) => setCtValue(e.target.value)}
                    placeholder="เช่น @dailystudio หรือ 089-xxx-xxxx"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    ลิงก์สำหรับกดเปิด (ถ้ามี)
                  </label>
                  <input
                    type="text"
                    value={ctUrl}
                    onChange={(e) => setCtUrl(e.target.value)}
                    placeholder="https://line.me/ti/p/..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-600"
                >
                  + เพิ่มช่องทางการติดต่อ
                </button>
              </form>

              <div className="space-y-2.5 lg:col-span-7">
                {data.profile.contactChannels.map((ct) => (
                  <div
                    key={ct.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-purple-700">
                        {ct.platform} • {ct.label}
                      </div>
                      <div className="font-display text-sm font-bold text-slate-900">
                        {ct.value}
                      </div>
                      {ct.url && ct.url !== '#' && (
                        <div className="truncate text-[11px] text-slate-500">{ct.url}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteContactChannel(ct.id)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="ลบช่องทางนี้"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Category Rate Table Editor */}
          <div className="rounded-3xl border border-purple-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-indigo-950">
                  กำหนดเรตราคาแต่ละหมวดหมู่ (คำนวณยอดโอนให้ลูกค้าอัตโนมัติ)
                </h2>
                <p className="text-xs text-slate-500">
                  กำหนดราคาทั้งแบบ Short สั้นๆ (30–60 วิ) และฉบับเต็ม (2–4 นาที) แยกตามหมวดหมู่และประเภทงาน
                </p>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-3 font-bold">หมวดหมู่</th>
                    <th className="px-2 py-2.5 font-bold text-violet-700">
                      เฉพาะเพลง (Short / เต็ม)
                    </th>
                    <th className="px-2 py-2.5 font-bold text-amber-700">
                      เฉพาะวิดีโอกราฟิก (Short / เต็ม)
                    </th>
                    <th className="px-2 py-2.5 font-bold text-teal-700">
                      ทั้งเพลง + วิดีโอ (Short / เต็ม)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(Object.keys(CATEGORY_META) as ContentCategory[]).map((cat) => (
                    <tr key={cat}>
                      <td className="py-3 pr-3 font-display font-bold text-slate-800">
                        <div>{CATEGORY_META[cat].shortLabel}</div>
                        <div className="text-[10px] font-normal text-slate-400">
                          (Short 30–60 วิ / เพลงเต็ม 2–3.5 นาที)
                        </div>
                      </td>
                      {(['music_only', 'video_only', 'music_and_video'] as JobType[]).map((jt) => (
                        <td key={jt} className="px-2 py-3">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              value={data.profile.categoryRates[cat][jt].short}
                              onChange={(e) =>
                                updateCategoryRate(cat, jt, 'short', Number(e.target.value) || 0)
                              }
                              title="Short 30-60 วิ"
                              className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-xs font-bold outline-none focus:border-violet-500"
                            />
                            <span className="text-slate-400">/</span>
                            <input
                              type="number"
                              min={0}
                              value={data.profile.categoryRates[cat][jt].full}
                              onChange={(e) =>
                                updateCategoryRate(cat, jt, 'full', Number(e.target.value) || 0)
                              }
                              title="ฉบับเต็ม 2-4 นาที"
                              className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-xs font-bold outline-none focus:border-violet-500"
                            />
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Customizable Sub-themes for Love / Family / Gift / Life Story */}
          <div className="rounded-3xl border border-rose-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <Music className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-indigo-950">
                  จัดการหัวข้อย่อยหมวด "แฟน &amp; ครอบครัว / ของขวัญ / เรื่องเล่า"
                </h2>
                <p className="text-xs text-slate-500">
                  เพิ่มหรือลบหัวข้อให้ลูกค้าเลือกได้เองบนหน้าสั่งงาน (เช่น ของขวัญวันสำคัญ เรื่องเล่าในชีวิต ความรู้สึก ฯลฯ)
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <input
                type="text"
                value={newGiftTheme}
                onChange={(e) => setNewGiftTheme(e.target.value)}
                placeholder="พิมพ์ชื่อหัวข้อย่อยใหม่ เช่น เพลงง้อแฟน / เพลงวันรับปริญญา..."
                className="min-w-[240px] flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-rose-400"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newGiftTheme.trim()) return;
                  addGiftTheme(newGiftTheme);
                  setNewGiftTheme('');
                }}
                className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-600"
              >
                + เพิ่มหัวข้อ
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {data.profile.customGiftThemes.map((theme) => (
                <span
                  key={theme}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-900"
                >
                  <span>{theme}</span>
                  <button
                    type="button"
                    onClick={() => deleteGiftTheme(theme)}
                    className="rounded-full p-0.5 text-rose-400 hover:bg-rose-200 hover:text-rose-700"
                    title="ลบหัวข้อนี้"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-slate-900">
              ข้อมูลสตูดิโอและราคาเริ่มต้น (อัปเดตหน้าร้านทันที)
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่อสตูดิโอ</label>
                <input
                  type="text"
                  value={data.profile.studioName}
                  onChange={(e) => updateProfile({ studioName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">สโลแกนหน้าร้าน</label>
                <input
                  type="text"
                  value={data.profile.tagline}
                  onChange={(e) => updateProfile({ tagline: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ข้อความสถานะคิว</label>
                <input
                  type="text"
                  value={data.profile.queueStatus}
                  onChange={(e) => updateProfile({ queueStatus: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">LINE ID ติดต่อ</label>
                <input
                  type="text"
                  value={data.profile.lineId}
                  onChange={(e) => updateProfile({ lineId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ราคาเริ่ม: เฉพาะเพลง (฿)</label>
                <input
                  type="number"
                  value={data.profile.startingPrices.music_only}
                  onChange={(e) =>
                    updateProfile({
                      startingPrices: {
                        ...data.profile.startingPrices,
                        music_only: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ราคาเริ่ม: เฉพาะวิดีโอกราฟิก (฿)</label>
                <input
                  type="number"
                  value={data.profile.startingPrices.video_only}
                  onChange={(e) =>
                    updateProfile({
                      startingPrices: {
                        ...data.profile.startingPrices,
                        video_only: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ราคาเริ่ม: ทั้งเพลง + วิดีโอ (฿)</label>
                <input
                  type="number"
                  value={data.profile.startingPrices.music_and_video}
                  onChange={(e) =>
                    updateProfile({
                      startingPrices: {
                        ...data.profile.startingPrices,
                        music_and_video: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              สำรองข้อมูล &amp; เตรียมขึ้นออนไลน์
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              ตอนนี้ข้อมูลทั้งหมดถูกบันทึกอัตโนมัติในเบราว์เซอร์ของคุณ สามารถส่งออกเป็นไฟล์ JSON เพื่อสำรองหรือย้ายเครื่องได้ทุกเมื่อ และพร้อมเชื่อมต่อ Firebase/Netlify เมื่อต้องการเปิดออนไลน์จริง
            </p>

            {backupMessage && (
              <div className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                {backupMessage}
              </div>
            )}

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-600"
              >
                <Download className="h-4 w-4" />
                <span>ดาวน์โหลดไฟล์สำรองข้อมูล (.json)</span>
              </button>

              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                <Upload className="h-4 w-4" />
                <span>นำเข้าไฟล์สำรองข้อมูล (.json)</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() =>
                  askConfirm({
                    title: 'ยืนยันรีเซ็ตข้อมูลทั้งหมด?',
                    description:
                      'การรีเซ็ตจะลบออเดอร์และตั้งค่าปัจจุบันกลับไปเป็นข้อมูลตัวอย่างเริ่มต้น แนะนำให้ดาวน์โหลดไฟล์สำรอง (.json) ก่อนครับ',
                    confirmLabel: 'ยืนยันรีเซ็ตข้อมูล',
                    onConfirm: resetDemoData,
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/50 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <RotateCcw className="h-4 w-4" />
                <span>รีเซ็ตกลับเป็นข้อมูลตัวอย่างเริ่มต้น</span>
              </button>
            </div>
          </div>
          </div>
        </div>
      )}
        </div>
      </div>

      {/* ORDER PRODUCTION DETAIL DRAWER / MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/45 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-violet-700">
                    {selectedOrder.id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      JOB_TYPE_META[selectedOrder.jobType].badgeClass
                    }`}
                  >
                    {JOB_TYPE_META[selectedOrder.jobType].label}
                  </span>
                </div>
                <h2 className="font-display mt-1.5 text-xl font-bold text-slate-900">
                  {selectedOrder.title}
                </h2>
                <div className="text-xs text-slate-500">
                  ลูกค้า: {selectedOrder.clientName} ({selectedOrder.clientContact})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              {/* Status & Payment Controls */}
              <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-600">สถานะงาน</label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, { status: e.target.value as OrderStatus })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold outline-none focus:border-violet-500"
                  >
                    {STATUS_COLUMNS.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-600">การชำระเงิน</label>
                  <select
                    value={selectedOrder.paymentStatus}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, {
                        paymentStatus: e.target.value as PaymentStatus,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold outline-none focus:border-violet-500"
                  >
                    <option value="unpaid">ยังไม่ชำระ (ชำระเต็มจำนวนก่อนเริ่มงาน)</option>
                    <option value="pending_verification">แนบสลิปแล้ว • รอแอดมินยืนยัน</option>
                    <option value="paid">ยืนยันชำระเต็มจำนวนแล้ว • เริ่มรับออเดอร์</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-600">ราคาตกลง (฿)</label>
                  <input
                    type="number"
                    value={selectedOrder.budget}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, { budget: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* Payment Slip Verification Box */}
              {selectedOrder.paymentSlipUrl && (
                <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-indigo-950">
                      <CreditCard className="h-4 w-4 text-sky-600" />
                      <span>สลิปการโอนเงินจากลูกค้า</span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        PAYMENT_STATUS_META[selectedOrder.paymentStatus].colorClass
                      }`}
                    >
                      {PAYMENT_STATUS_META[selectedOrder.paymentStatus].label}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <a
                      href={selectedOrder.paymentSlipUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-xl border border-sky-200 bg-white p-1.5"
                    >
                      <img
                        src={selectedOrder.paymentSlipUrl}
                        alt="สลิปโอนเงิน"
                        className="mx-auto max-h-56 rounded-lg object-contain"
                      />
                    </a>
                    <div className="flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5 text-xs text-slate-700">
                        <div className="rounded-xl bg-white p-2.5 ring-1 ring-sky-200">
                          <div className="text-[11px] text-slate-500">
                            ยอดที่ต้องโอนตามเรต (
                            {selectedOrder.durationTier
                              ? getDurationTierMeta(selectedOrder.category, selectedOrder.durationTier)
                                  .shortLabel
                              : 'ตามเรต'}
                            )
                          </div>
                          <div className="font-display text-lg font-extrabold text-indigo-950">
                            ฿{selectedOrder.budget.toLocaleString()}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>ยอดที่ลูกค้าแจ้งโอน:</span>
                          <strong className="text-base text-emerald-700">
                            ฿{(selectedOrder.paidAmount ?? selectedOrder.budget).toLocaleString()}
                          </strong>
                        </div>
                        {(selectedOrder.paidAmount ?? selectedOrder.budget) ===
                        selectedOrder.budget ? (
                          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>ยอดตรงตามเรตที่กำหนด</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                            <span>
                              ยอดไม่ตรงตามเรต (ต่างกัน ฿
                              {Math.abs(
                                (selectedOrder.paidAmount ?? selectedOrder.budget) -
                                  selectedOrder.budget
                              ).toLocaleString()}
                              )
                            </span>
                          </div>
                        )}
                        {selectedOrder.paidAt && (
                          <div className="text-[11px] text-slate-500">
                            เวลาส่งสลิป: {selectedOrder.paidAt}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        {selectedOrder.paymentStatus !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => verifyOrderPayment(selectedOrder.id)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>ยืนยันรับเงิน &amp; เริ่มทำงานทันที</span>
                          </button>
                        )}
                        {selectedOrder.paymentStatus === 'pending_verification' && (
                          <button
                            type="button"
                            onClick={() =>
                              askConfirm({
                                title: 'ยืนยันปฏิเสธสลิป / แจ้งโอนใหม่?',
                                description:
                                  'ระบบจะเปลี่ยนสถานะการชำระเงินกลับเป็น "ยังไม่ชำระ" เพื่อให้ลูกค้าโอนใหม่',
                                confirmLabel: 'ยืนยันแจ้งโอนใหม่',
                                onConfirm: () =>
                                  updateOrder(selectedOrder.id, { paymentStatus: 'unpaid' }),
                              })
                            }
                            className="w-full rounded-xl border border-rose-200 bg-white py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            สลิปไม่ถูกต้อง / แจ้งลูกค้าโอนใหม่
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Brief summary + Copy full info */}
              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-500">
                    รายละเอียดบรีฟ ลิงก์ตัวอย่าง และช่องทางติดต่อลูกค้า
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyOrderSummary(selectedOrder)}
                    className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2.5 py-1 text-[11px] font-bold text-purple-700 hover:bg-purple-100"
                  >
                    <Copy className="h-3 w-3" />
                    <span>{copiedBrief ? 'คัดลอกข้อมูลครบแล้ว!' : 'คัดลอกสรุปบรีฟทั้งหมด'}</span>
                  </button>
                </div>
                <div className="mt-2 space-y-1 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
                  <div>
                    <strong>ช่องทางติดต่อลูกค้า:</strong> {selectedOrder.clientName} —{' '}
                    <span className="font-semibold text-violet-700">{selectedOrder.clientContact}</span>
                  </div>
                  {selectedOrder.deliveryChannel && (
                    <div>
                      <strong>ช่องทางส่งมอบงานที่ลูกค้าเลือก:</strong>{' '}
                      <span className="font-semibold text-emerald-700">
                        {selectedOrder.deliveryChannel}
                      </span>
                    </div>
                  )}
                  {selectedOrder.subCategory && (
                    <div>
                      <strong>หัวข้อพิเศษ:</strong>{' '}
                      <span className="font-semibold text-rose-700">
                        {selectedOrder.subCategory}
                      </span>
                    </div>
                  )}
                  {selectedOrder.musicGenre && (
                    <div>
                      <strong>แนวเพลงที่ต้องการ:</strong>{' '}
                      <span className="font-semibold text-purple-700">
                        {selectedOrder.musicGenre}
                      </span>
                    </div>
                  )}
                  {selectedOrder.vocalStyle && (
                    <div>
                      <strong>สไตล์เสียงร้อง:</strong>{' '}
                      <span className="font-semibold text-fuchsia-700">
                        {selectedOrder.vocalStyle}
                      </span>
                    </div>
                  )}
                  {selectedOrder.usageRights && (
                    <div>
                      <strong>รูปแบบการใช้งาน:</strong>{' '}
                      <span className="font-semibold text-teal-700">
                        {selectedOrder.usageRights}
                      </span>
                    </div>
                  )}
                  {selectedOrder.videoSize && (
                    <div>
                      <strong>ขนาดวิดีโอ:</strong>{' '}
                      <span className="font-semibold text-indigo-900">
                        {selectedOrder.videoSize} ({selectedOrder.includeSubtitles === false ? 'ไม่ใส่ซับไตเติ้ล' : 'ใส่ซับไตเติ้ล'})
                      </span>
                    </div>
                  )}
                  {selectedOrder.keyNames && (
                    <div>
                      <strong>ชื่อสำคัญที่ต้องใส่ในเพลง:</strong> {selectedOrder.keyNames}
                    </div>
                  )}
                  {selectedOrder.keyPhrases && (
                    <div>
                      <strong>ประโยคเด็ด/คำสำคัญ:</strong> {selectedOrder.keyPhrases}
                    </div>
                  )}
                  {selectedOrder.avoidNotes && (
                    <div>
                      <strong>สิ่งที่ไม่ต้องการ/คำต้องห้าม:</strong>{' '}
                      <span className="text-rose-600">{selectedOrder.avoidNotes}</span>
                    </div>
                  )}
                  {selectedOrder.visualDirection && (
                    <div>
                      <strong>รายละเอียดฉาก/ตัวละครการ์ตูน:</strong> {selectedOrder.visualDirection}
                    </div>
                  )}
                  {selectedOrder.cartoonRefPhotoUrl && (
                    <div className="mt-2 rounded-xl border border-purple-200 bg-purple-50/50 p-2.5">
                      <div className="mb-1 text-[11px] font-bold text-purple-800">
                        🔒 รูปต้นแบบหน้าลูกค้าสำหรับทำตัวละครการ์ตูน (เห็นเฉพาะแอดมินหลังบ้านเท่านั้น)
                      </div>
                      <img
                        src={selectedOrder.cartoonRefPhotoUrl}
                        alt="รูปต้นแบบการ์ตูนลูกค้า"
                        className="max-h-40 rounded-lg border border-purple-200 object-contain"
                      />
                    </div>
                  )}
                </div>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                  {selectedOrder.brief}
                </p>
                {selectedOrder.moodAndStyle && (
                  <div className="mt-2 text-xs text-slate-600">
                    <strong>สไตล์/อารมณ์:</strong> {selectedOrder.moodAndStyle}
                  </div>
                )}
                {selectedOrder.referenceUrl && (
                  <div className="mt-2 text-xs">
                    <strong className="text-slate-600">ตัวอย่างเพลงที่อยากได้: </strong>
                    {/^https?:\/\//i.test(selectedOrder.referenceUrl) ? (
                      <a
                        href={selectedOrder.referenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1 font-semibold text-violet-700 hover:bg-violet-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        เปิดลิงก์เพลงตัวอย่าง
                      </a>
                    ) : (
                      <span className="rounded-lg bg-violet-50 px-2.5 py-1 font-semibold text-violet-800">
                        {selectedOrder.referenceUrl}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Production Checklist */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    เช็กลิสต์การผลิต (แสดงความคืบหน้าให้ลูกค้าเห็นด้วย)
                  </h3>
                </div>
                <div className="space-y-2">
                  {selectedOrder.checklist.map((item) => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 transition hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() =>
                            updateOrder(selectedOrder.id, {
                              checklist: selectedOrder.checklist.map((c) =>
                                c.id === item.id ? { ...c, done: !c.done } : c
                              ),
                            })
                          }
                          className="h-4 w-4 rounded accent-violet-600"
                        />
                        <span
                          className={`text-sm ${
                            item.done ? 'text-slate-400 line-through' : 'text-slate-800'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.track === 'audio'
                            ? 'bg-violet-100 text-violet-700'
                            : item.track === 'video'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.track === 'audio'
                          ? 'เพลง/เสียง'
                          : item.track === 'video'
                            ? 'วิดีโอกราฟิก'
                            : 'ทั่วไป'}
                      </span>
                    </label>
                  ))}
                </div>

                {/* Add custom checklist step */}
                <div className="mt-2.5 flex gap-2">
                  <select
                    value={newChecklistTrack}
                    onChange={(e) =>
                      setNewChecklistTrack(e.target.value as 'audio' | 'video' | 'general')
                    }
                    className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold outline-none"
                  >
                    <option value="audio">เพลง/เสียง</option>
                    <option value="video">วิดีโอกราฟิก</option>
                    <option value="general">ทั่วไป</option>
                  </select>
                  <input
                    type="text"
                    value={newChecklistText}
                    onChange={(e) => setNewChecklistText(e.target.value)}
                    placeholder="เพิ่มขั้นตอนย่อย..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddChecklist}
                    className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-600"
                  >
                    เพิ่ม
                  </button>
                </div>
              </div>

              {/* Quick Private Tracking Link & Receipt Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyPrivateClientLink(selectedOrder.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-xs font-bold text-purple-700 hover:bg-purple-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>
                    {copiedClientLink
                      ? 'คัดลอกลิงก์ส่วนตัวให้ลูกค้าแล้ว!'
                      : 'คัดลอกลิงก์เช็กสถานะส่วนตัวให้ลูกค้า'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    issueOrderReceipt(selectedOrder.id);
                    setReceiptOrder(selectedOrder);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  <span>ออก / พิมพ์ใบเสร็จรับเงิน + สลิป</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    askConfirm({
                      title: selectedOrder.finalHandoverApproved
                        ? 'ยืนยันล็อกไฟล์กลับเป็นโหมดตรวจดราฟต์?'
                        : 'ยืนยันว่าลูกค้ารับงานต้นฉบับแล้ว?',
                      description: selectedOrder.finalHandoverApproved
                        ? 'ลูกค้าจะไม่สามารถดาวน์โหลดไฟล์ได้ชั่วคราวจนกว่าจะปลดล็อกอีกครั้ง'
                        : 'เมื่อกดยืนยัน ระบบจะปลดล็อกให้ลูกค้าดาวน์โหลดไฟล์ต้นฉบับ (MP3/WAV/Full HD) และเปลี่ยนสถานะเป็นส่งมอบเสร็จสมบูรณ์',
                      confirmLabel: selectedOrder.finalHandoverApproved
                        ? 'ยืนยันล็อกกลับ'
                        : 'ยืนยันลูกค้ารับงานต้นฉบับแล้ว',
                      danger: false,
                      onConfirm: () =>
                        approveFinalHandover(
                          selectedOrder.id,
                          !selectedOrder.finalHandoverApproved
                        ),
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-xs ${
                    selectedOrder.finalHandoverApproved
                      ? 'bg-amber-500 hover:bg-amber-600'
                      : 'bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:opacity-95'
                  }`}
                >
                  {selectedOrder.finalHandoverApproved ? (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>ปลดล็อกแล้ว (กดเพื่อล็อกกลับ)</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="h-3.5 w-3.5" />
                      <span>ยืนยันลูกค้ารับงานต้นฉบับแล้ว (ปลดล็อกดาวน์โหลด)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Client Draft Publisher (v1 / rev1 / rev2) & Storyboard */}
              <div className="rounded-2xl border border-purple-200 bg-purple-50/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-indigo-950">
                    <FileText className="h-4 w-4 text-purple-600" />
                    <span>ส่งดราฟต์เนื้อเพลง (แบบที่ 1 / แก้ 1 / แก้ 2) &amp; Storyboard ให้ลูกค้ากดยืนยัน</span>
                  </div>
                  {selectedOrder.draftConfirmedByClient && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      ✓ ลูกค้ายืนยันแบบที่ {selectedOrder.confirmedLyricVersion || 1} แล้ว
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {([1, 2, 3] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setDraftVersionSlot(v);
                        const existing = selectedOrder.lyricDrafts?.find((d) => d.version === v);
                        setDraftLyricsInput(existing?.lyrics || '');
                      }}
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${
                        draftVersionSlot === v
                          ? 'bg-violet-600 text-white'
                          : 'bg-white text-slate-700 ring-1 ring-purple-200'
                      }`}
                    >
                      {v === 1 ? 'แบบที่ 1 (ต้นฉบับ)' : `แบบแก้ครั้งที่ ${v - 1}`}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  value={draftLyricsInput}
                  onChange={(e) => setDraftLyricsInput(e.target.value)}
                  placeholder="วางเนื้อเพลงเวอร์ชันนี้แล้วกดอัปเดต เพื่อให้ลูกค้าเห็นและกดยืนยันในลิงก์ติดตามงานทันที..."
                  className="mt-2 w-full rounded-xl border border-purple-200 bg-white p-3 text-xs outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={handlePublishLyricDraft}
                  className="mt-2 rounded-xl bg-violet-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-violet-700"
                >
                  อัปเดตดราฟต์ขึ้นหน้าลูกค้าทันที
                </button>

                <div className="mt-3">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Storyboard ลำดับฉากวิดีโอ (แสดงให้ลูกค้าตรวจพร้อมเนื้อเพลง)
                  </label>
                  <textarea
                    rows={3}
                    value={selectedOrder.storyboard || ''}
                    onChange={(e) => updateOrder(selectedOrder.id, { storyboard: e.target.value })}
                    placeholder="ฉาก 1 (0:00–0:30): ...&#10;ฉาก 2 (0:30–1:15): ..."
                    className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-xs outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Extra / Free Revision Requests from Client */}
              {selectedOrder.extraRevisions && selectedOrder.extraRevisions.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
                  <div className="text-xs font-bold text-amber-950">
                    คำขอแก้ไขงานจากลูกค้า ({selectedOrder.extraRevisions.length} รายการ)
                  </div>
                  <div className="mt-2 space-y-2.5">
                    {selectedOrder.extraRevisions.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-xl border border-amber-200 bg-white p-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-indigo-950">
                            {rev.target === 'lyrics'
                              ? 'แก้ไขเนื้อเพลง'
                              : rev.target === 'video'
                                ? 'แก้ไขวิดีโอ/ซับไตเติ้ล'
                                : 'เปลี่ยนแนว/แต่งใหม่ทั้งหมด'}{' '}
                            • {rev.fee === 0 ? 'ฟรีตามสิทธิ์' : `ค่าแก้ไข ฿${rev.fee}`}
                          </span>
                          {rev.verified ? (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              ✓ อนุมัติแล้ว
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => verifyExtraRevision(selectedOrder.id, rev.id)}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700"
                            >
                              ยืนยันสลิปค่าแก้ไข (฿{rev.fee})
                            </button>
                          )}
                        </div>
                        <p className="mt-1 text-slate-700">{rev.notes}</p>
                        {rev.slipUrl && (
                          <a
                            href={rev.slipUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-block"
                          >
                            <img
                              src={rev.slipUrl}
                              alt="สลิปค่าแก้ไข"
                              className="max-h-32 rounded-lg border border-slate-200 object-contain"
                            />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Lyrics / Story Script Workspace */}
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <FileText className="h-4 w-4 text-violet-600" />
                  <span>พื้นที่เขียนเนื้อเพลง / บทนิทาน / สคริปต์</span>
                </div>
                <textarea
                  rows={6}
                  value={selectedOrder.lyricsOrScript}
                  onChange={(e) =>
                    updateOrder(selectedOrder.id, { lyricsOrScript: e.target.value })
                  }
                  placeholder="พิมพ์เนื้อเพลง บทนิทาน หรือสตอรี่บอร์ดทีละฉากไว้ที่นี่ได้เลย..."
                  className="w-full rounded-2xl border border-slate-200 bg-amber-50/30 p-3.5 text-sm leading-relaxed outline-none focus:border-violet-500 focus:bg-white"
                />
              </div>

              {/* Deliverables Links */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Link2 className="h-4 w-4 text-teal-600" />
                  <span>ลิงก์ส่งดราฟต์ &amp; ไฟล์งาน (ลูกค้าเปิดดูได้ในหน้าเช็กสถานะ)</span>
                </div>
                <div className="space-y-2">
                  {selectedOrder.deliverables.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                    >
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-violet-700 hover:underline"
                      >
                        {d.label}
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          updateOrder(selectedOrder.id, {
                            deliverables: selectedOrder.deliverables.filter((x) => x.id !== d.id),
                          })
                        }
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newDelivLabel}
                    onChange={(e) => setNewDelivLabel(e.target.value)}
                    placeholder="ชื่อไฟล์ เช่น Demo เพลง v1"
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
                  />
                  <input
                    type="url"
                    value={newDelivUrl}
                    onChange={(e) => setNewDelivUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddDeliverable}
                    className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                  >
                    แนบลิงก์
                  </button>
                </div>
              </div>

              {/* Internal Notes */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-600">
                  โน้ตส่วนตัวของสตูดิโอ (ลูกค้าไม่เห็น)
                </label>
                <textarea
                  rows={2}
                  value={selectedOrder.internalNotes}
                  onChange={(e) =>
                    updateOrder(selectedOrder.id, { internalNotes: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
                />
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="flex items-center justify-between border-t border-slate-200 p-4">
              <button
                type="button"
                onClick={() =>
                  askConfirm({
                    title: `ยืนยันการลบออเดอร์ ${selectedOrder.id}?`,
                    description: `ต้องการลบออเดอร์ "${selectedOrder.title}" ออกจากระบบถาวรใช่หรือไม่? การลบไม่สามารถย้อนกลับได้`,
                    confirmLabel: 'ยืนยันลบออเดอร์',
                    onConfirm: () => {
                      deleteOrder(selectedOrder.id);
                      setSelectedOrderId(null);
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
                <span>ลบออเดอร์นี้</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-violet-600"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>บันทึกและปิด</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL NEW ORDER MODAL */}
      {showNewOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateManualOrder}
            className="w-full max-w-lg space-y-4 rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                สร้างออเดอร์ใหม่ (กรณีรับงานจากแชท/LINE)
              </h2>
              <button
                type="button"
                onClick={() => setShowNewOrderModal(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่องาน *</label>
                <input
                  type="text"
                  required
                  value={moTitle}
                  onChange={(e) => setMoTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่อลูกค้า *</label>
                <input
                  type="text"
                  required
                  value={moClient}
                  onChange={(e) => setMoClient(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ช่องทางติดต่อ</label>
                <input
                  type="text"
                  value={moContact}
                  onChange={(e) => setMoContact(e.target.value)}
                  placeholder="LINE / เบอร์โทร"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ประเภทงาน</label>
                <select
                  value={moJobType}
                  onChange={(e) => setMoJobType(e.target.value as JobType)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                >
                  <option value="music_only">เฉพาะเพลง / เสียง</option>
                  <option value="video_only">เฉพาะวิดีโอกราฟิก</option>
                  <option value="music_and_video">ทั้งเพลง + วิดีโอกราฟิก</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">หมวดหมู่</label>
                <select
                  value={moCategory}
                  onChange={(e) => setMoCategory(e.target.value as ContentCategory)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                >
                  {(Object.keys(CATEGORY_META) as ContentCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_META[cat].shortLabel}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ราคา (฿)</label>
                <input
                  type="number"
                  value={moBudget}
                  onChange={(e) => setMoBudget(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">กำหนดส่ง</label>
                <input
                  type="date"
                  value={moDeadline}
                  onChange={(e) => setMoDeadline(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">รายละเอียดบรีฟ</label>
                <textarea
                  rows={3}
                  value={moBrief}
                  onChange={(e) => setMoBrief(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewOrderModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white hover:bg-violet-700"
              >
                <Music className="h-3.5 w-3.5" />
                <span>สร้างออเดอร์</span>
              </button>
            </div>
          </form>
        </div>
      )}
      {receiptOrder && (
        <ReceiptModal
          order={receiptOrder}
          profile={data.profile}
          onClose={() => setReceiptOrder(null)}
        />
      )}

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        danger={confirmState.danger}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
        onConfirm={() => {
          confirmState.onConfirm();
          setConfirmState((s) => ({ ...s, open: false }));
        }}
      />
    </div>
  );
}
