import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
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
import { db, stripUndefined } from '../firebase';

const STORAGE_KEY = 'daily_studio_music_v3';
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

function normalizeProfile(profile: StudioProfile): StudioProfile {
  const next = { ...profile };
  if (!next.categoryRates) {
    next.categoryRates = DEFAULT_CATEGORY_RATES;
  }
  if (!next.paymentConfig) {
    next.paymentConfig = INITIAL_STUDIO_DATA.profile.paymentConfig;
  } else if (!next.paymentConfig.qrCodesByAmount) {
    next.paymentConfig = { ...next.paymentConfig, qrCodesByAmount: {} };
  }
  if (!Array.isArray(next.customGiftThemes) || next.customGiftThemes.length === 0) {
    next.customGiftThemes = DEFAULT_GIFT_THEMES;
  }
  if (!Array.isArray(next.contactChannels)) {
    next.contactChannels = INITIAL_STUDIO_DATA.profile.contactChannels;
  }
  return next;
}

function loadInitialData(): StudioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STUDIO_DATA;
    const parsed = JSON.parse(raw) as StudioData;
    if (!parsed.profile || !Array.isArray(parsed.orders)) return INITIAL_STUDIO_DATA;
    return {
      profile: normalizeProfile(parsed.profile),
      orders: parsed.orders,
      portfolio: Array.isArray(parsed.portfolio) ? parsed.portfolio : INITIAL_STUDIO_DATA.portfolio,
      channels: Array.isArray(parsed.channels) ? parsed.channels : INITIAL_STUDIO_DATA.channels,
      admins:
        Array.isArray(parsed.admins) && parsed.admins.length > 0
          ? parsed.admins
          : INITIAL_STUDIO_DATA.admins,
      feedbacks: Array.isArray(parsed.feedbacks) ? parsed.feedbacks : [],
    };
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

function sortOrdersNewest(orders: StudioOrder[]): StudioOrder[] {
  return [...orders].sort((a, b) => {
    if (a.createdAt !== b.createdAt) return b.createdAt.localeCompare(a.createdAt);
    return b.id.localeCompare(a.id);
  });
}

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StudioData>(loadInitialData);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>('connecting');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const seededRef = useRef(false);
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

  const markSynced = useCallback(() => {
    setCloudStatus('online');
    setLastSyncedAt(new Date().toLocaleTimeString('th-TH'));
  }, []);

  const writePublicConfig = useCallback(
    async (profile: StudioProfile, portfolio: PortfolioItem[], channels: CreatorChannel[]) => {
      setCloudStatus('saving');
      try {
        await setDoc(
          doc(db, 'studio', 'public_config'),
          stripUndefined({ profile, portfolio, channels })
        );
        markSynced();
      } catch {
        setCloudStatus('local');
      }
    },
    [markSynced]
  );

  const writeOrder = useCallback(
    async (order: StudioOrder) => {
      setCloudStatus('saving');
      try {
        await setDoc(doc(db, 'orders', order.id), stripUndefined(order));
        markSynced();
      } catch {
        setCloudStatus('local');
      }
    },
    [markSynced]
  );

  const removeOrderDoc = useCallback(
    async (orderId: string) => {
      setCloudStatus('saving');
      try {
        await deleteDoc(doc(db, 'orders', orderId));
        markSynced();
      } catch {
        setCloudStatus('local');
      }
    },
    [markSynced]
  );

  const writeAdminDoc = useCallback(
    async (admin: AdminUser) => {
      setCloudStatus('saving');
      try {
        await setDoc(doc(db, 'admins', admin.id), stripUndefined(admin));
        markSynced();
      } catch {
        setCloudStatus('local');
      }
    },
    [markSynced]
  );

  const removeAdminDoc = useCallback(
    async (adminId: string) => {
      setCloudStatus('saving');
      try {
        await deleteDoc(doc(db, 'admins', adminId));
        markSynced();
      } catch {
        setCloudStatus('local');
      }
    },
    [markSynced]
  );

  const writeFeedbackDoc = useCallback(
    async (fb: FeedbackEntry) => {
      setCloudStatus('saving');
      try {
        await setDoc(doc(db, 'feedbacks', fb.id), stripUndefined(fb));
        markSynced();
      } catch {
        setCloudStatus('local');
      }
    },
    [markSynced]
  );

  const removeFeedbackDoc = useCallback(
    async (fbId: string) => {
      setCloudStatus('saving');
      try {
        await deleteDoc(doc(db, 'feedbacks', fbId));
        markSynced();
      } catch {
        setCloudStatus('local');
      }
    },
    [markSynced]
  );

  // Real-time Firestore onSnapshot subscriptions across all 4 collections
  useEffect(() => {
    const unsubConfig = onSnapshot(
      doc(db, 'studio', 'public_config'),
      (snap) => {
        if (snap.exists()) {
          const val = snap.data() as {
            profile?: StudioProfile;
            portfolio?: PortfolioItem[];
            channels?: CreatorChannel[];
          };
          setData((prev) => ({
            ...prev,
            profile: val.profile ? normalizeProfile(val.profile) : prev.profile,
            portfolio: Array.isArray(val.portfolio) ? val.portfolio : prev.portfolio,
            channels: Array.isArray(val.channels) ? val.channels : prev.channels,
          }));
          markSynced();
        } else if (!seededRef.current) {
          seededRef.current = true;
          const seed = dataRef.current;
          void writePublicConfig(seed.profile, seed.portfolio, seed.channels);
          seed.orders.forEach((o) => void writeOrder(o));
          seed.admins.forEach((a) => void writeAdminDoc(a));
          seed.feedbacks.forEach((f) => void writeFeedbackDoc(f));
        }
      },
      () => {
        setCloudStatus('local');
      }
    );

    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => d.data() as StudioOrder);
          setData((prev) => ({ ...prev, orders: sortOrdersNewest(loaded) }));
          markSynced();
        }
      },
      () => {
        setCloudStatus('local');
      }
    );

    const unsubAdmins = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => d.data() as AdminUser);
          setData((prev) => ({ ...prev, admins: loaded }));
          markSynced();
        }
      },
      () => {
        setCloudStatus('local');
      }
    );

    const unsubFeedbacks = onSnapshot(
      collection(db, 'feedbacks'),
      (snap) => {
        const loaded = snap.docs
          .map((d) => d.data() as FeedbackEntry)
          .sort((a, b) => b.id.localeCompare(a.id));
        setData((prev) => ({ ...prev, feedbacks: loaded }));
        markSynced();
      },
      () => {
        setCloudStatus('local');
      }
    );

    return () => {
      unsubConfig();
      unsubOrders();
      unsubAdmins();
      unsubFeedbacks();
    };
  }, [markSynced, writeAdminDoc, writeFeedbackDoc, writeOrder, writePublicConfig]);

  const refreshFromCloud = useCallback(async () => {
    try {
      const ordersSnap = await getDocs(collection(db, 'orders'));
      if (!ordersSnap.empty) {
        const loaded = ordersSnap.docs.map((d) => d.data() as StudioOrder);
        setData((prev) => ({ ...prev, orders: sortOrdersNewest(loaded) }));
      }
      markSynced();
    } catch {
      setCloudStatus('local');
    }
  }, [markSynced]);

  const currentAdmin = data.admins.find((a) => a.id === currentAdminId) ?? null;

  const loginAdmin = (pin: string, username?: string) => {
    const trimmedPin = pin.trim();
    const trimmedUser = (username || '').trim().toLowerCase();
    if (!trimmedPin) return { ok: false, error: 'กรุณากรอกรหัสผ่านแอดมิน' };

    const matched = data.admins.find((a) => {
      if (trimmedUser) {
        return a.username.toLowerCase() === trimmedUser && a.pin === trimmedPin;
      }
      return a.pin === trimmedPin;
    });

    if (!matched) return { ok: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };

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
    setData((prev) => ({ ...prev, admins: [...prev.admins, created] }));
    void writeAdminDoc(created);
    return { ok: true };
  };

  const updateAdmin: StudioContextValue['updateAdmin'] = (id, patch) => {
    setData((prev) => {
      const nextAdmins = prev.admins.map((a) => {
        if (a.id !== id) return a;
        const updated = { ...a, ...patch };
        void writeAdminDoc(updated);
        return updated;
      });
      return { ...prev, admins: nextAdmins };
    });
  };

  const deleteAdmin: StudioContextValue['deleteAdmin'] = (id) => {
    if (data.admins.length <= 1) return { ok: false, error: 'ไม่สามารถลบแอดมินคนสุดท้ายได้' };
    if (id === currentAdminId) return { ok: false, error: 'ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้' };
    setData((prev) => ({ ...prev, admins: prev.admins.filter((a) => a.id !== id) }));
    void removeAdminDoc(id);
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

    setData((prev) => ({ ...prev, orders: [newOrder, ...prev.orders] }));
    void writeOrder(newOrder);
    return newOrder;
  };

  const mutateOrder = (id: string, fn: (o: StudioOrder) => StudioOrder) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => {
        if (order.id !== id) return order;
        const updated = fn(order);
        void writeOrder(updated);
        return updated;
      }),
    }));
  };

  const verifyOrderPayment = (id: string) => {
    mutateOrder(id, (order) => ({
      ...order,
      paymentStatus: 'paid',
      status: order.status === 'new' || order.status === 'quoting' ? 'in_production' : order.status,
      receiptNumber: order.receiptNumber || `RCP-${order.id}`,
      receiptIssuedAt: order.receiptIssuedAt || new Date().toISOString().slice(0, 10),
    }));
  };

  const confirmClientDraft = (id: string, chosenVersion: number) => {
    mutateOrder(id, (order) => ({
      ...order,
      confirmedLyricVersion: chosenVersion,
      draftConfirmedByClient: true,
      status: order.status === 'review' ? 'in_production' : order.status,
    }));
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
    mutateOrder(id, (order) => ({
      ...order,
      lyricsRevisionsUsed:
        req.target === 'lyrics'
          ? (order.lyricsRevisionsUsed ?? 0) + 1
          : (order.lyricsRevisionsUsed ?? 0),
      videoRevisionsUsed:
        req.target === 'video'
          ? (order.videoRevisionsUsed ?? 0) + 1
          : (order.videoRevisionsUsed ?? 0),
      draftConfirmedByClient: false,
      extraRevisions: [...(order.extraRevisions ?? []), newRev],
    }));
  };

  const verifyExtraRevision = (orderId: string, revisionId: string) => {
    mutateOrder(orderId, (order) => ({
      ...order,
      extraRevisions: (order.extraRevisions ?? []).map((rev) =>
        rev.id === revisionId ? { ...rev, verified: true } : rev
      ),
    }));
  };

  const approveFinalHandover = (orderId: string, approved: boolean) => {
    mutateOrder(orderId, (order) => ({
      ...order,
      finalHandoverApproved: approved,
      status: approved ? 'completed' : order.status,
      receiptNumber: approved ? order.receiptNumber || `RCP-${order.id}` : order.receiptNumber,
      receiptIssuedAt: approved
        ? order.receiptIssuedAt || new Date().toISOString().slice(0, 10)
        : order.receiptIssuedAt,
    }));
  };

  const issueOrderReceipt = (id: string) => {
    mutateOrder(id, (order) => ({
      ...order,
      receiptNumber: order.receiptNumber || `RCP-${order.id}`,
      receiptIssuedAt: order.receiptIssuedAt || new Date().toISOString().slice(0, 10),
    }));
  };

  const updateOrder = (id: string, patch: Partial<StudioOrder>) => {
    mutateOrder(id, (order) => {
      const nextJobType: JobType = patch.jobType ?? order.jobType;
      const checklist =
        patch.checklist ??
        (patch.jobType && patch.jobType !== order.jobType
          ? createDefaultChecklist(nextJobType)
          : order.checklist);
      return { ...order, ...patch, checklist };
    });
  };

  const deleteOrder = (id: string) => {
    setData((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== id) }));
    void removeOrderDoc(id);
  };

  const mutatePublicConfig = (
    updater: (prev: StudioData) => {
      profile: StudioProfile;
      portfolio: PortfolioItem[];
      channels: CreatorChannel[];
    }
  ) => {
    setData((prev) => {
      const next = updater(prev);
      void writePublicConfig(next.profile, next.portfolio, next.channels);
      return { ...prev, ...next };
    });
  };

  const setQrCodeForAmount = (amountKey: string, dataUrl: string) => {
    const cleanKey = amountKey.trim();
    if (!cleanKey) return;
    mutatePublicConfig((prev) => ({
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
      portfolio: prev.portfolio,
      channels: prev.channels,
    }));
  };

  const removeQrCodeForAmount = (amountKey: string) => {
    mutatePublicConfig((prev) => {
      const nextMap = { ...(prev.profile.paymentConfig.qrCodesByAmount ?? {}) };
      delete nextMap[amountKey];
      return {
        profile: {
          ...prev.profile,
          paymentConfig: { ...prev.profile.paymentConfig, qrCodesByAmount: nextMap },
        },
        portfolio: prev.portfolio,
        channels: prev.channels,
      };
    });
  };

  const updateCategoryRate = (
    category: ContentCategory,
    jobType: JobType,
    tier: DurationTier,
    price: number
  ) => {
    mutatePublicConfig((prev) => {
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
      const minFor = (jt: JobType) => Math.min(...categories.map((c) => nextRates[c][jt].short));
      return {
        profile: {
          ...prev.profile,
          categoryRates: nextRates,
          startingPrices: {
            music_only: minFor('music_only'),
            video_only: minFor('video_only'),
            music_and_video: minFor('music_and_video'),
          },
        },
        portfolio: prev.portfolio,
        channels: prev.channels,
      };
    });
  };

  const updatePaymentConfig = (patch: Partial<PaymentConfig>) => {
    mutatePublicConfig((prev) => ({
      profile: {
        ...prev.profile,
        paymentConfig: { ...prev.profile.paymentConfig, ...patch },
      },
      portfolio: prev.portfolio,
      channels: prev.channels,
    }));
  };

  const addContactChannel = (channel: Omit<ContactChannel, 'id'>) => {
    const created: ContactChannel = { ...channel, id: `ct-${Date.now()}` };
    mutatePublicConfig((prev) => ({
      profile: {
        ...prev.profile,
        contactChannels: [...prev.profile.contactChannels, created],
      },
      portfolio: prev.portfolio,
      channels: prev.channels,
    }));
  };

  const deleteContactChannel = (id: string) => {
    mutatePublicConfig((prev) => ({
      profile: {
        ...prev.profile,
        contactChannels: prev.profile.contactChannels.filter((c) => c.id !== id),
      },
      portfolio: prev.portfolio,
      channels: prev.channels,
    }));
  };

  const addGiftTheme = (theme: string) => {
    const clean = theme.trim();
    if (!clean) return;
    mutatePublicConfig((prev) => {
      if (prev.profile.customGiftThemes.includes(clean)) {
        return { profile: prev.profile, portfolio: prev.portfolio, channels: prev.channels };
      }
      return {
        profile: {
          ...prev.profile,
          customGiftThemes: [...prev.profile.customGiftThemes, clean],
        },
        portfolio: prev.portfolio,
        channels: prev.channels,
      };
    });
  };

  const deleteGiftTheme = (theme: string) => {
    mutatePublicConfig((prev) => ({
      profile: {
        ...prev.profile,
        customGiftThemes: prev.profile.customGiftThemes.filter((t) => t !== theme),
      },
      portfolio: prev.portfolio,
      channels: prev.channels,
    }));
  };

  const addPortfolioItem = (item: Omit<PortfolioItem, 'id'>) => {
    const created: PortfolioItem = { ...item, id: `pf-${Date.now()}` };
    mutatePublicConfig((prev) => ({
      profile: prev.profile,
      portfolio: [created, ...prev.portfolio],
      channels: prev.channels,
    }));
  };

  const updatePortfolioItem = (id: string, patch: Partial<PortfolioItem>) => {
    mutatePublicConfig((prev) => ({
      profile: prev.profile,
      portfolio: prev.portfolio.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      channels: prev.channels,
    }));
  };

  const deletePortfolioItem = (id: string) => {
    mutatePublicConfig((prev) => ({
      profile: prev.profile,
      portfolio: prev.portfolio.filter((p) => p.id !== id),
      channels: prev.channels,
    }));
  };

  const addChannel = (channel: Omit<CreatorChannel, 'id'>) => {
    const created: CreatorChannel = { ...channel, id: `ch-${Date.now()}` };
    mutatePublicConfig((prev) => ({
      profile: prev.profile,
      portfolio: prev.portfolio,
      channels: [...prev.channels, created],
    }));
  };

  const updateChannel = (id: string, patch: Partial<CreatorChannel>) => {
    mutatePublicConfig((prev) => ({
      profile: prev.profile,
      portfolio: prev.portfolio,
      channels: prev.channels.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const deleteChannel = (id: string) => {
    mutatePublicConfig((prev) => ({
      profile: prev.profile,
      portfolio: prev.portfolio,
      channels: prev.channels.filter((c) => c.id !== id),
    }));
  };

  const updateProfile = (patch: Partial<StudioProfile>) => {
    mutatePublicConfig((prev) => ({
      profile: { ...prev.profile, ...patch },
      portfolio: prev.portfolio,
      channels: prev.channels,
    }));
  };

  const addFeedback = (input: Omit<FeedbackEntry, 'id' | 'createdAt'>) => {
    const created: FeedbackEntry = {
      ...input,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toLocaleString('th-TH'),
    };
    setData((prev) => ({ ...prev, feedbacks: [created, ...(prev.feedbacks ?? [])] }));
    void writeFeedbackDoc(created);
  };

  const deleteFeedback = (id: string) => {
    setData((prev) => ({
      ...prev,
      feedbacks: (prev.feedbacks ?? []).filter((f) => f.id !== id),
    }));
    void removeFeedbackDoc(id);
  };

  const exportJson = () => JSON.stringify(data, null, 2);

  const importJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as StudioData;
      if (!parsed.profile || !Array.isArray(parsed.orders)) {
        return { ok: false, error: 'รูปแบบไฟล์ JSON ไม่ถูกต้อง' };
      }
      const next: StudioData = {
        profile: normalizeProfile(parsed.profile),
        orders: parsed.orders,
        portfolio: parsed.portfolio || [],
        channels: parsed.channels || [],
        admins:
          Array.isArray(parsed.admins) && parsed.admins.length > 0
            ? parsed.admins
            : INITIAL_STUDIO_DATA.admins,
        feedbacks: parsed.feedbacks || [],
      };
      setData(next);
      void writePublicConfig(next.profile, next.portfolio, next.channels);
      next.orders.forEach((o) => void writeOrder(o));
      next.admins.forEach((a) => void writeAdminDoc(a));
      next.feedbacks.forEach((f) => void writeFeedbackDoc(f));
      return { ok: true };
    } catch {
      return { ok: false, error: 'ไม่สามารถอ่านไฟล์ JSON ได้' };
    }
  };

  const resetDemoData = () => {
    setData(INITIAL_STUDIO_DATA);
    void writePublicConfig(
      INITIAL_STUDIO_DATA.profile,
      INITIAL_STUDIO_DATA.portfolio,
      INITIAL_STUDIO_DATA.channels
    );
    INITIAL_STUDIO_DATA.orders.forEach((o) => void writeOrder(o));
    INITIAL_STUDIO_DATA.admins.forEach((a) => void writeAdminDoc(a));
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
