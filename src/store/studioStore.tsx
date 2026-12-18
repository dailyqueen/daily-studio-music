import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AdminUser,
  ContactChannel,
  ContentCategory,
  CreatorChannel,
  DurationTier,
  ExtraRevisionRequest,
  FeedbackEntry,
  JobType,
  PaymentConfig,
  PortfolioItem,
  StudioData,
  StudioOrder,
  StudioProfile,
} from '../types';
import {
  createDefaultChecklist,
  DEFAULT_CATEGORY_RATES,
  DEFAULT_GIFT_THEMES,
  INITIAL_STUDIO_DATA,
} from '../data/seed';

const STORAGE_KEY = 'daily_studio_music_v3';
const LEGACY_STORAGE_KEY = 'daily_studio_data_v1';
const SESSION_ADMIN_KEY = 'daily_studio_current_admin_id';

export type CloudSyncStatus = 'connecting' | 'online' | 'saving' | 'local';

interface StudioContextValue {
  data: StudioData;
  cloudStatus: CloudSyncStatus;
  lastSyncedAt: string | null;
  refreshFromCloud: () => Promise<void>;
  currentAdmin: AdminUser | null;
  loginAdmin: (pin: string, username?: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;
  addAdmin: (input: Omit<AdminUser, 'id' | 'createdAt'>) => { ok: boolean; error?: string };
  updateAdmin: (id: string, patch: Partial<Omit<AdminUser, 'id' | 'createdAt'>>) => void;
  deleteAdmin: (id: string) => { ok: boolean; error?: string };
  createOrder: (
    input: Omit<
      StudioOrder,
      'id' | 'createdAt' | 'status' | 'paymentStatus' | 'checklist' | 'deliverables' | 'internalNotes' | 'lyricsOrScript'
    > & { lyricsOrScript?: string }
  ) => StudioOrder;
  verifyOrderPayment: (id: string) => void;
  confirmClientDraft: (id: string, chosenVersion: number) => void;
  submitClientRevision: (
    id: string,
    req: Omit<ExtraRevisionRequest, 'id' | 'verified' | 'createdAt'>
  ) => void;
  verifyExtraRevision: (orderId: string, revisionId: string) => void;
  approveFinalHandover: (orderId: string, approved: boolean) => void;
  issueOrderReceipt: (id: string) => void;
  setQrCodeForAmount: (amountKey: string, dataUrl: string) => void;
  removeQrCodeForAmount: (amountKey: string) => void;
  addFeedback: (input: Omit<FeedbackEntry, 'id' | 'createdAt'>) => void;
  deleteFeedback: (id: string) => void;
  updateCategoryRate: (
    category: ContentCategory,
    jobType: JobType,
    tier: DurationTier,
    price: number
  ) => void;
  updatePaymentConfig: (patch: Partial<PaymentConfig>) => void;
  addContactChannel: (channel: Omit<ContactChannel, 'id'>) => void;
  deleteContactChannel: (id: string) => void;
  addGiftTheme: (theme: string) => void;
  deleteGiftTheme: (theme: string) => void;
  updateOrder: (id: string, patch: Partial<StudioOrder>) => void;
  deleteOrder: (id: string) => void;
  addPortfolioItem: (item: Omit<PortfolioItem, 'id'>) => void;
  updatePortfolioItem: (id: string, patch: Partial<PortfolioItem>) => void;
  deletePortfolioItem: (id: string) => void;
  addChannel: (channel: Omit<CreatorChannel, 'id'>) => void;
  updateChannel: (id: string, patch: Partial<CreatorChannel>) => void;
  deleteChannel: (id: string) => void;
  updateProfile: (patch: Partial<StudioProfile>) => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

function loadInitialData(): StudioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StudioData;
      if (parsed.profile && Array.isArray(parsed.orders)) {
        if (!Array.isArray(parsed.admins) || parsed.admins.length === 0) {
          parsed.admins = INITIAL_STUDIO_DATA.admins;
        }
        if (!parsed.profile.categoryRates) {
          parsed.profile.categoryRates = DEFAULT_CATEGORY_RATES;
          parsed.profile.startingPrices = INITIAL_STUDIO_DATA.profile.startingPrices;
        } else if (
          parsed.profile.startingPrices?.music_only === 500 &&
          parsed.profile.startingPrices?.music_and_video === 800
        ) {
          // Auto-migrate previous 500/800 table to the updated 490/790 table
          parsed.profile.categoryRates = DEFAULT_CATEGORY_RATES;
          parsed.profile.startingPrices = INITIAL_STUDIO_DATA.profile.startingPrices;
        }
        if (!Array.isArray(parsed.profile.customGiftThemes) || parsed.profile.customGiftThemes.length === 0) {
          parsed.profile.customGiftThemes = DEFAULT_GIFT_THEMES;
        }
        if (!Array.isArray(parsed.feedbacks)) {
          parsed.feedbacks = [];
        }
        if (!parsed.profile.paymentConfig.qrCodesByAmount) {
          parsed.profile.paymentConfig.qrCodesByAmount = {};
        }
        // Migrate any old deposit_paid to paid (full payment only)
        parsed.orders = parsed.orders.map((o) =>
          (o.paymentStatus as string) === 'deposit_paid' ? { ...o, paymentStatus: 'paid' } : o
        );
        return parsed;
      }
    }

    // Carry over user's saved admins, QR/bank config & contacts from v1 if present
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<StudioData>;
      return {
        ...INITIAL_STUDIO_DATA,
        admins: Array.isArray(legacy.admins) && legacy.admins.length > 0
          ? legacy.admins
          : INITIAL_STUDIO_DATA.admins,
        profile: {
          ...INITIAL_STUDIO_DATA.profile,
          paymentConfig: legacy.profile?.paymentConfig || INITIAL_STUDIO_DATA.profile.paymentConfig,
          contactChannels:
            Array.isArray(legacy.profile?.contactChannels) && legacy.profile.contactChannels.length > 0
              ? legacy.profile.contactChannels
              : INITIAL_STUDIO_DATA.profile.contactChannels,
        },
      };
    }
    return INITIAL_STUDIO_DATA;
  } catch {
    return INITIAL_STUDIO_DATA;
  }
}

function generateOrderId(existingOrders: StudioOrder[]): string {
  const year = new Date().getFullYear();
  const maxNum = existingOrders.reduce((max, order) => {
    const match = order.id.match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 0;
    return Math.max(max, num);
  }, 0);
  return `DS-${year}-${String(maxNum + 1).padStart(3, '0')}`;
}

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StudioData>(loadInitialData);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>('connecting');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const isCloudAvailableRef = useRef(false);
  const isSavingRef = useRef(false);
  const dataRef = useRef<StudioData>(data);
  dataRef.current = data;

  const [currentAdminId, setCurrentAdminId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SESSION_ADMIN_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  const normalizeCloudData = (raw: StudioData): StudioData => {
    const next = { ...raw };
    if (!Array.isArray(next.admins) || next.admins.length === 0) {
      next.admins = INITIAL_STUDIO_DATA.admins;
    }
    if (!Array.isArray(next.feedbacks)) {
      next.feedbacks = [];
    }
    if (!next.profile.categoryRates) {
      next.profile.categoryRates = DEFAULT_CATEGORY_RATES;
    }
    if (!next.profile.paymentConfig.qrCodesByAmount) {
      next.profile.paymentConfig.qrCodesByAmount = {};
    }
    if (!Array.isArray(next.profile.customGiftThemes) || next.profile.customGiftThemes.length === 0) {
      next.profile.customGiftThemes = DEFAULT_GIFT_THEMES;
    }
    return next;
  };

  const pushFullStateToCloud = useCallback(async (nextData: StudioData) => {
    if (!isCloudAvailableRef.current) return;
    isSavingRef.current = true;
    setCloudStatus('saving');
    try {
      const res = await fetch('/api/studio-state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextData),
      });
      if (res.ok) {
        setCloudStatus('online');
        setLastSyncedAt(new Date().toLocaleTimeString('th-TH'));
      }
    } catch {
      // keep local copy if offline temporarily
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  const postAtomicActionToCloud = useCallback(async (payload: Record<string, unknown>) => {
    if (!isCloudAvailableRef.current) return;
    isSavingRef.current = true;
    setCloudStatus('saving');
    try {
      const res = await fetch('/api/studio-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, fallbackSeed: dataRef.current }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.ok && json?.data) {
          setData(normalizeCloudData(json.data as StudioData));
        }
        setCloudStatus('online');
        setLastSyncedAt(new Date().toLocaleTimeString('th-TH'));
      }
    } catch {
      // ignore offline error
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  const refreshFromCloud = useCallback(async () => {
    if (isSavingRef.current) return;
    try {
      const res = await fetch('/api/studio-state', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        isCloudAvailableRef.current = false;
        setCloudStatus('local');
        return;
      }
      const json = await res.json();
      isCloudAvailableRef.current = true;
      if (json.empty || !json.data) {
        // First time ever: seed cloud with current data
        await pushFullStateToCloud(dataRef.current);
      } else {
        setData(normalizeCloudData(json.data as StudioData));
        setCloudStatus('online');
        setLastSyncedAt(new Date().toLocaleTimeString('th-TH'));
      }
    } catch {
      isCloudAvailableRef.current = false;
      setCloudStatus('local');
    }
  }, [pushFullStateToCloud]);

  // Initial hydrate + periodic 12s sync + focus sync for multi-device collaboration
  useEffect(() => {
    refreshFromCloud();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && isCloudAvailableRef.current) {
        refreshFromCloud();
      }
    }, 12000);
    const onFocus = () => {
      if (isCloudAvailableRef.current) refreshFromCloud();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshFromCloud]);

  // Helper for admin mutations that persist full state to cloud
  const commitAdminMutation = (updater: (prev: StudioData) => StudioData) => {
    setData((prev) => {
      const next = updater(prev);
      void pushFullStateToCloud(next);
      return next;
    });
  };

  const currentAdmin = data.admins.find((a) => a.id === currentAdminId) ?? null;

  const loginAdmin = (pin: string, username?: string) => {
    const trimmedPin = pin.trim();
    const trimmedUser = (username || '').trim().toLowerCase();
    if (!trimmedPin) {
      return { ok: false, error: 'กรุณากรอกรหัสผ่านแอดมิน' };
    }

    const matched = data.admins.find((a) => {
      if (trimmedUser) {
        return a.username.toLowerCase() === trimmedUser && a.pin === trimmedPin;
      }
      return a.pin === trimmedPin;
    });

    if (!matched) {
      return { ok: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
    }

    setCurrentAdminId(matched.id);
    try {
      sessionStorage.setItem(SESSION_ADMIN_KEY, matched.id);
    } catch {
      // ignore
    }
    return { ok: true };
  };

  const logoutAdmin = () => {
    setCurrentAdminId(null);
    try {
      sessionStorage.removeItem(SESSION_ADMIN_KEY);
    } catch {
      // ignore
    }
  };

  const addAdmin: StudioContextValue['addAdmin'] = (input) => {
    const cleanUsername = input.username.trim().toLowerCase();
    const cleanPin = input.pin.trim();
    if (!input.name.trim() || !cleanUsername || !cleanPin) {
      return { ok: false, error: 'กรุณากรอกชื่อ ชื่อผู้ใช้ และรหัสผ่านให้ครบ' };
    }
    if (cleanPin.length < 4) {
      return { ok: false, error: 'รหัสผ่านควรมีอย่างน้อย 4 ตัวอักษร' };
    }
    if (data.admins.some((a) => a.username.toLowerCase() === cleanUsername)) {
      return { ok: false, error: 'ชื่อผู้ใช้นี้มีอยู่แล้ว กรุณาใช้ชื่ออื่น' };
    }

    const created: AdminUser = {
      id: `adm-${Date.now()}`,
      name: input.name.trim(),
      username: cleanUsername,
      pin: cleanPin,
      role: input.role,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    commitAdminMutation((prev) => ({
      ...prev,
      admins: [...prev.admins, created],
    }));
    return { ok: true };
  };

  const updateAdmin: StudioContextValue['updateAdmin'] = (id, patch) => {
    commitAdminMutation((prev) => ({
      ...prev,
      admins: prev.admins.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const deleteAdmin: StudioContextValue['deleteAdmin'] = (id) => {
    if (data.admins.length <= 1) {
      return { ok: false, error: 'ไม่สามารถลบแอดมินคนสุดท้ายได้' };
    }
    if (id === currentAdminId) {
      return { ok: false, error: 'ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้' };
    }
    commitAdminMutation((prev) => ({
      ...prev,
      admins: prev.admins.filter((a) => a.id !== id),
    }));
    return { ok: true };
  };

  const createOrder: StudioContextValue['createOrder'] = (input) => {
    const hasSlip = Boolean(input.paymentSlipUrl);
    const newOrder: StudioOrder = {
      id: generateOrderId(data.orders),
      title: input.title,
      clientName: input.clientName,
      clientContact: input.clientContact,
      jobType: input.jobType,
      category: input.category,
      durationTier: input.durationTier ?? 'full',
      durationPreference: input.durationPreference,
      occasion: input.occasion,
      moods: input.moods,
      tempo: input.tempo,
      includeSubtitles: input.includeSubtitles,
      allowPortfolio: input.allowPortfolio ?? true,
      status: hasSlip ? 'quoting' : 'new',
      paymentStatus: hasSlip ? 'pending_verification' : 'unpaid',
      budget: input.budget,
      deadline: input.deadline,
      createdAt: new Date().toISOString().slice(0, 10),
      brief: input.brief,
      keyNames: input.keyNames,
      keyPhrases: input.keyPhrases,
      avoidNotes: input.avoidNotes,
      visualDirection: input.visualDirection,
      useSelfPhotoForCartoon: input.useSelfPhotoForCartoon,
      cartoonRefPhotoUrl: input.cartoonRefPhotoUrl,
      moodAndStyle: input.moodAndStyle,
      subCategory: input.subCategory,
      musicGenre: input.musicGenre,
      vocalStyle: input.vocalStyle,
      usageRights: input.usageRights,
      videoSize: input.videoSize,
      deliveryChannel: input.deliveryChannel,
      referenceUrl: input.referenceUrl,
      lyricsOrScript: input.lyricsOrScript || '',
      storyboard: '',
      lyricDrafts: [],
      finalHandoverApproved: false,
      lyricsRevisionsUsed: 0,
      videoRevisionsUsed: 0,
      extraRevisions: [],
      checklist: createDefaultChecklist(input.jobType),
      deliverables: [],
      internalNotes: '',
      paymentSlipUrl: input.paymentSlipUrl,
      paidAmount: input.paidAmount,
      paidAt: input.paidAt,
    };

    setData((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
    }));
    void postAtomicActionToCloud({ action: 'create_order', order: newOrder });
    return newOrder;
  };

  const verifyOrderPayment = (id: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => {
        if (order.id !== id) return order;
        return {
          ...order,
          paymentStatus: 'paid',
          status: order.status === 'new' || order.status === 'quoting' ? 'in_production' : order.status,
          receiptNumber: order.receiptNumber || `RCP-${order.id}`,
          receiptIssuedAt: order.receiptIssuedAt || new Date().toISOString().slice(0, 10),
        };
      }),
    }));
  };

  const confirmClientDraft = (id: string, chosenVersion: number) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === id
          ? {
              ...order,
              confirmedLyricVersion: chosenVersion,
              draftConfirmedByClient: true,
              status: order.status === 'review' ? 'in_production' : order.status,
            }
          : order
      ),
    }));
    void postAtomicActionToCloud({
      action: 'client_confirm_draft',
      orderId: id,
      chosenVersion,
    });
  };

  const submitClientRevision = (
    id: string,
    req: Omit<ExtraRevisionRequest, 'id' | 'verified' | 'createdAt'>
  ) => {
    const isFree = req.fee === 0;
    const newRev: ExtraRevisionRequest = {
      ...req,
      id: `rev-${Date.now()}`,
      verified: isFree,
      createdAt: new Date().toLocaleString('th-TH'),
    };

    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => {
        if (order.id !== id) return order;
        const nextLyricsUsed =
          req.target === 'lyrics'
            ? (order.lyricsRevisionsUsed ?? 0) + 1
            : (order.lyricsRevisionsUsed ?? 0);
        const nextVideoUsed =
          req.target === 'video'
            ? (order.videoRevisionsUsed ?? 0) + 1
            : (order.videoRevisionsUsed ?? 0);

        return {
          ...order,
          lyricsRevisionsUsed: nextLyricsUsed,
          videoRevisionsUsed: nextVideoUsed,
          draftConfirmedByClient: false,
          extraRevisions: [...(order.extraRevisions ?? []), newRev],
        };
      }),
    }));
    void postAtomicActionToCloud({
      action: 'client_submit_revision',
      orderId: id,
      revision: newRev,
    });
  };

  const verifyExtraRevision = (orderId: string, revisionId: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          extraRevisions: (order.extraRevisions ?? []).map((rev) =>
            rev.id === revisionId ? { ...rev, verified: true } : rev
          ),
        };
      }),
    }));
  };

  const approveFinalHandover = (orderId: string, approved: boolean) => {
    commitAdminMutation((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              finalHandoverApproved: approved,
              status: approved ? 'completed' : order.status,
              receiptNumber: approved ? order.receiptNumber || `RCP-${order.id}` : order.receiptNumber,
              receiptIssuedAt: approved
                ? order.receiptIssuedAt || new Date().toISOString().slice(0, 10)
                : order.receiptIssuedAt,
            }
          : order
      ),
    }));
  };

  const setQrCodeForAmount = (amountKey: string, dataUrl: string) => {
    const cleanKey = amountKey.trim();
    if (!cleanKey) return;
    commitAdminMutation((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        paymentConfig: {
          ...prev.profile.paymentConfig,
          qrCodesByAmount: {
            ...(prev.profile.paymentConfig.qrCodesByAmount ?? {}),
            [cleanKey]: dataUrl,
          },
        },
      },
    }));
  };

  const removeQrCodeForAmount = (amountKey: string) => {
    commitAdminMutation((prev) => {
      const nextMap = { ...(prev.profile.paymentConfig.qrCodesByAmount ?? {}) };
      delete nextMap[amountKey];
      return {
        ...prev,
        profile: {
          ...prev.profile,
          paymentConfig: {
            ...prev.profile.paymentConfig,
            qrCodesByAmount: nextMap,
          },
        },
      };
    });
  };

  const addFeedback = (input: Omit<FeedbackEntry, 'id' | 'createdAt'>) => {
    const created: FeedbackEntry = {
      ...input,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toLocaleString('th-TH'),
    };
    setData((prev) => ({
      ...prev,
      feedbacks: [created, ...(prev.feedbacks ?? [])],
    }));
    void postAtomicActionToCloud({ action: 'add_feedback', feedback: created });
  };

  const deleteFeedback = (id: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      feedbacks: (prev.feedbacks ?? []).filter((f) => f.id !== id),
    }));
  };

  const issueOrderReceipt = (id: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === id
          ? {
              ...order,
              receiptNumber: order.receiptNumber || `RCP-${order.id}`,
              receiptIssuedAt: order.receiptIssuedAt || new Date().toISOString().slice(0, 10),
            }
          : order
      ),
    }));
  };

  const updateCategoryRate = (
    category: ContentCategory,
    jobType: JobType,
    tier: DurationTier,
    price: number
  ) => {
    commitAdminMutation((prev) => {
      const nextRates = {
        ...prev.profile.categoryRates,
        [category]: {
          ...prev.profile.categoryRates[category],
          [jobType]: {
            ...prev.profile.categoryRates[category][jobType],
            [tier]: Math.max(0, price),
          },
        },
      };

      const categories = Object.keys(nextRates) as ContentCategory[];
      const minFor = (jt: JobType) =>
        Math.min(...categories.map((c) => nextRates[c][jt].short));

      return {
        ...prev,
        profile: {
          ...prev.profile,
          categoryRates: nextRates,
          startingPrices: {
            music_only: minFor('music_only'),
            video_only: minFor('video_only'),
            music_and_video: minFor('music_and_video'),
          },
        },
      };
    });
  };

  const updatePaymentConfig = (patch: Partial<PaymentConfig>) => {
    commitAdminMutation((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        paymentConfig: {
          ...prev.profile.paymentConfig,
          ...patch,
        },
      },
    }));
  };

  const addContactChannel = (channel: Omit<ContactChannel, 'id'>) => {
    const created: ContactChannel = {
      ...channel,
      id: `ct-${Date.now()}`,
    };
    commitAdminMutation((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        contactChannels: [...prev.profile.contactChannels, created],
      },
    }));
  };

  const deleteContactChannel = (id: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        contactChannels: prev.profile.contactChannels.filter((c) => c.id !== id),
      },
    }));
  };

  const addGiftTheme = (theme: string) => {
    const clean = theme.trim();
    if (!clean) return;
    commitAdminMutation((prev) => {
      if (prev.profile.customGiftThemes.includes(clean)) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          customGiftThemes: [...prev.profile.customGiftThemes, clean],
        },
      };
    });
  };

  const deleteGiftTheme = (theme: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        customGiftThemes: prev.profile.customGiftThemes.filter((t) => t !== theme),
      },
    }));
  };

  const updateOrder = (id: string, patch: Partial<StudioOrder>) => {
    commitAdminMutation((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => {
        if (order.id !== id) return order;
        const nextJobType: JobType = patch.jobType ?? order.jobType;
        const checklist =
          patch.checklist ??
          (patch.jobType && patch.jobType !== order.jobType
            ? createDefaultChecklist(nextJobType)
            : order.checklist);
        return { ...order, ...patch, checklist };
      }),
    }));
  };

  const deleteOrder = (id: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== id),
    }));
  };

  const addPortfolioItem = (item: Omit<PortfolioItem, 'id'>) => {
    const created: PortfolioItem = {
      ...item,
      id: `pf-${Date.now()}`,
    };
    commitAdminMutation((prev) => ({
      ...prev,
      portfolio: [created, ...prev.portfolio],
    }));
  };

  const updatePortfolioItem = (id: string, patch: Partial<PortfolioItem>) => {
    commitAdminMutation((prev) => ({
      ...prev,
      portfolio: prev.portfolio.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deletePortfolioItem = (id: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      portfolio: prev.portfolio.filter((p) => p.id !== id),
    }));
  };

  const addChannel = (channel: Omit<CreatorChannel, 'id'>) => {
    const created: CreatorChannel = {
      ...channel,
      id: `ch-${Date.now()}`,
    };
    commitAdminMutation((prev) => ({
      ...prev,
      channels: [...prev.channels, created],
    }));
  };

  const updateChannel = (id: string, patch: Partial<CreatorChannel>) => {
    commitAdminMutation((prev) => ({
      ...prev,
      channels: prev.channels.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const deleteChannel = (id: string) => {
    commitAdminMutation((prev) => ({
      ...prev,
      channels: prev.channels.filter((c) => c.id !== id),
    }));
  };

  const updateProfile = (patch: Partial<StudioProfile>) => {
    commitAdminMutation((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const exportJson = () => JSON.stringify(data, null, 2);

  const importJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as StudioData;
      if (!parsed.profile || !Array.isArray(parsed.orders)) {
        return { ok: false, error: 'รูปแบบไฟล์ JSON ไม่ถูกต้อง' };
      }
      const normalized = normalizeCloudData(parsed);
      setData(normalized);
      void pushFullStateToCloud(normalized);
      return { ok: true };
    } catch {
      return { ok: false, error: 'ไม่สามารถอ่านไฟล์ JSON ได้' };
    }
  };

  const resetDemoData = () => {
    setData(INITIAL_STUDIO_DATA);
    void pushFullStateToCloud(INITIAL_STUDIO_DATA);
  };

  return (
    <StudioContext.Provider
      value={{
        data,
        cloudStatus,
        lastSyncedAt,
        refreshFromCloud,
        currentAdmin,
        loginAdmin,
        logoutAdmin,
        addAdmin,
        updateAdmin,
        deleteAdmin,
        createOrder,
        verifyOrderPayment,
        confirmClientDraft,
        submitClientRevision,
        verifyExtraRevision,
        approveFinalHandover,
        issueOrderReceipt,
        setQrCodeForAmount,
        removeQrCodeForAmount,
        addFeedback,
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
        updatePortfolioItem,
        deletePortfolioItem,
        addChannel,
        updateChannel,
        deleteChannel,
        updateProfile,
        exportJson,
        importJson,
        resetDemoData,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
