export type JobType = 'music_only' | 'video_only' | 'music_and_video';

export type DurationTier = 'short' | 'full';

export type ContentCategory =
  | 'love_family'
  | 'kids_learning'
  | 'lullaby'
  | 'story_song'
  | 'brand_jingle';

export type OrderStatus =
  | 'new'
  | 'quoting'
  | 'in_production'
  | 'review'
  | 'completed';

export type PaymentStatus =
  | 'unpaid'
  | 'pending_verification'
  | 'paid';

export interface ChecklistItem {
  id: string;
  label: string;
  track: 'audio' | 'video' | 'general';
  done: boolean;
}

export interface DeliverableLink {
  id: string;
  label: string;
  url: string;
  type: 'audio' | 'video' | 'lyrics' | 'other';
}

export interface LyricDraftVersion {
  version: 1 | 2 | 3;
  label: string;
  lyrics: string;
  updatedAt: string;
}

export interface ExtraRevisionRequest {
  id: string;
  target: 'lyrics' | 'video' | 'full_remake';
  fee: number;
  notes: string;
  slipUrl?: string;
  verified: boolean;
  createdAt: string;
}

export interface StudioOrder {
  id: string;
  title: string;
  clientName: string;
  clientContact: string;
  jobType: JobType;
  category: ContentCategory;
  durationTier?: DurationTier;
  durationPreference?: string;
  occasion?: string;
  moods?: string[];
  tempo?: 'ช้า' | 'กลาง' | 'เร็ว';
  includeSubtitles?: boolean;
  allowPortfolio?: boolean;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  budget: number;
  deadline: string;
  createdAt: string;
  brief: string;
  keyNames?: string;
  keyPhrases?: string;
  avoidNotes?: string;
  visualDirection?: string;
  useSelfPhotoForCartoon?: boolean;
  cartoonRefPhotoUrl?: string;
  moodAndStyle: string;
  subCategory?: string;
  musicGenre?: string;
  vocalStyle?: string;
  usageRights?: string;
  videoSize?: string;
  deliveryChannel?: string;
  referenceUrl: string;
  lyricsOrScript: string;
  storyboard?: string;
  lyricDrafts?: LyricDraftVersion[];
  confirmedLyricVersion?: number;
  draftConfirmedByClient?: boolean;
  finalHandoverApproved?: boolean;
  lyricsRevisionsUsed?: number;
  videoRevisionsUsed?: number;
  extraRevisions?: ExtraRevisionRequest[];
  checklist: ChecklistItem[];
  deliverables: DeliverableLink[];
  internalNotes: string;
  paymentSlipUrl?: string;
  paidAmount?: number;
  paidAt?: string;
  receiptNumber?: string;
  receiptIssuedAt?: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: ContentCategory;
  jobType: JobType;
  description: string;
  duration: string;
  coverUrl: string;
  accentGradient: string;
  mediaUrl: string;
  audioUrl?: string;
  videoUrl?: string;
  styleGroup?: string;
  channelName: string;
  featured: boolean;
  tags: string[];
  previewPreset: 'kids' | 'lullaby' | 'love' | 'story' | 'brand';
}

export interface CreatorChannel {
  id: string;
  name: string;
  platform: 'YouTube' | 'TikTok' | 'Spotify' | 'Facebook' | 'Podcast' | 'Instagram';
  handle: string;
  url: string;
  description: string;
  highlight: string;
  color: string;
}

export interface PaymentConfig {
  bankName: string;
  accountNumber: string;
  accountName: string;
  qrCodeUrl: string;
  qrCodesByAmount?: Record<string, string>;
  paymentNote: string;
}

export interface FeedbackEntry {
  id: string;
  senderName: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface ContactChannel {
  id: string;
  platform: 'LINE' | 'Facebook' | 'Instagram' | 'TikTok' | 'Phone' | 'Email' | 'Website';
  label: string;
  value: string;
  url: string;
}

export type CategoryRateTable = Record<
  ContentCategory,
  Record<JobType, { short: number; full: number }>
>;

export interface StudioProfile {
  studioName: string;
  tagline: string;
  lineId: string;
  email: string;
  queueStatus: string;
  acceptingOrders: boolean;
  startingPrices: {
    music_only: number;
    video_only: number;
    music_and_video: number;
  };
  categoryRates: CategoryRateTable;
  customGiftThemes: string[];
  paymentConfig: PaymentConfig;
  contactChannels: ContactChannel[];
}

export interface AdminUser {
  id: string;
  name: string;
  username: string;
  pin: string;
  role: 'owner' | 'staff';
  createdAt: string;
}

export interface StudioData {
  profile: StudioProfile;
  orders: StudioOrder[];
  portfolio: PortfolioItem[];
  channels: CreatorChannel[];
  admins: AdminUser[];
  feedbacks: FeedbackEntry[];
}
