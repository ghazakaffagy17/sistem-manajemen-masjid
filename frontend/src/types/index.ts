export type UserRole = 'ADMIN_PLATFORM' | 'ADMIN_MASJID' | 'JEMAAH';

export type ActivityStatus = 'terencana' | 'berlangsung' | 'selesai' | 'dibatalkan';
export type FinanceType = 'income' | 'expense';
export type PrayerTime = 'subuh' | 'zuhur' | 'asar' | 'magrib' | 'isya';
export type OfficerType = 'imam' | 'muazin';
export type ScheduleStatus = 'terjadwal' | 'selesai' | 'diganti' | 'dibatalkan';
export type StudySessionStatus = 'terjadwal' | 'berlangsung' | 'selesai' | 'dibatalkan';
export type NotificationType =
  | 'announcement'
  | 'activity'
  | 'study_session'
  | 'prayer_schedule'
  | 'general';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface Mosque {
  id: string;
  name: string;
  type: string;
  address: string;
  city: string;
  district?: string | null;
  province: string;
  postal_code: string;
  phone: string;
  email: string;
  website: string;
  google_maps_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
  takmir_leader: string;
  bank_account: string;
  bank_name: string;
  qris_image?: string | null;
  zakat_qris_image?: string | null;
  description: string;
  is_active: boolean;
  is_verified?: boolean;
  follower_count?: number;
  is_following?: boolean;
  created_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  mosque_id?: string | null;
  mosque_name?: string | null;
  phone: string;
  membership_number?: string | null;
  registered_activity_ids: string[];
  is_active: boolean;
  last_login: string;
}

export interface LoginHistoryItem {
  id: string | number;
  user_id?: string;
  name: string;
  email: string;
  role?: UserRole;
  ip_address?: string;
  user_agent?: string;
  success: boolean;
  created_at: string;
}

export interface SystemModule {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  icon_name: string;
  features_included: string[];
  is_system_core: boolean;
  sort_order?: number;
}

export interface MosqueModuleConfig {
  mosque_id: string;
  module_id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  icon_name: string;
  is_system_core: boolean;
  is_enabled: boolean;
  updated_at: string;
  updated_by: string;
}

export interface Activity {
  id: string;
  mosque_id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  time_start?: string;
  time_end?: string;
  time_label?: string;
  location: string;
  speaker: string;
  description: string;
  target_audience: string;
  is_public: boolean;
  auto_announce?: boolean;
  status: ActivityStatus;
  mosque_name?: string;
  is_registered?: boolean;
}

export interface Announcement {
  id: string;
  mosque_id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  is_pinned: boolean;
  is_public: boolean;
  category: string;
  mosque_name?: string;
}

export interface FinanceRecord {
  id: string;
  mosque_id: string;
  type: FinanceType;
  category: string;
  amount: number;
  date: string;
  description: string;
  recorded_by: string;
  receipt_number: string;
}

export interface FinanceSummary {
  total_income: number;
  total_expense: number;
  balance: number;
}

export interface PrayerSchedule {
  id: string;
  mosque_id: string;
  officer_name: string;
  officer_type: OfficerType;
  prayer_time: PrayerTime;
  schedule_date: string;
  time_start?: string | null;
  notes?: string | null;
  status: ScheduleStatus;
  created_at: string;
  mosque_name?: string;
}

export interface StudySession {
  id: string;
  mosque_id: string;
  ustaz_name: string;
  title: string;
  category: string;
  session_date: string;
  time_start: string;
  time_end: string;
  location: string;
  description?: string | null;
  is_public: boolean;
  status: StudySessionStatus;
  created_at: string;
  mosque_name?: string;
}

export interface MosqueFollowItem {
  id: string;
  mosque_id: string;
  name: string;
  type?: string | null;
  city?: string | null;
  province?: string | null;
  address?: string | null;
  description?: string | null;
  takmir_leader?: string | null;
  bank_name?: string | null;
  bank_account?: string | null;
  qris_image?: string | null;
  follower_count: number;
  is_following: boolean;
  followed_at?: string | null;
}

export interface FeedItem {
  type: 'announcement' | 'activity' | 'study_session' | string;
  id: string;
  title: string;
  description: string;
  mosque_id: string;
  mosque_name: string;
  mosque_city?: string | null;
  created_at: string;
}

export interface AppNotification {
  id: number;
  user_id: string;
  mosque_id: string;
  mosque_name: string;
  type: NotificationType;
  title: string;
  message: string;
  ref_id?: string | null;
  is_read: boolean;
  created_at: string;
  read_at?: string | null;
}

export interface PlatformDashboardStats {
  total_mosques: number;
  active_mosques: number;
  pending_mosques: number;
  total_users: number;
  total_jemaah: number;
  total_activities: number;
  total_announcements: number;
  recent_mosques: Mosque[];
  recent_logins: LoginHistoryItem[];
}

export interface MosqueDashboardStats {
  total_activities: number;
  upcoming_activities_count: number;
  total_announcements: number;
  total_income: number;
  total_expense: number;
  balance: number;
  follower_count: number;
  total_schedules_today: number;
  total_study_sessions: number;
  upcoming_activities: Activity[];
  recent_announcements: Announcement[];
}

export interface MosqueAccessRequest {
  id: string;
  mosque_id: string;
  mosque_name: string;
  mosque_city?: string | null;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string;
  position: string;
  notes: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  reject_reason?: string | null;
  created_at: string;
  submitted_at?: string;
}

export interface MosqueRegistrationRequest {
  id: string;
  mosque_name: string;
  mosque_type: string;
  address: string;
  city: string;
  district?: string | null;
  province: string;
  postal_code?: string | null;
  contact_phone?: string | null;
  contact_email?: string | null;
  google_maps_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
  admin_name: string;
  admin_phone?: string | null;
  admin_email: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  reject_reason?: string | null;
  created_mosque_id?: string | null;
  created_admin_id?: string | null;
  created_at: string;
}

export interface MosqueArticle {
  id: string;
  slug?: string;
  mosque_id: string;
  mosque_name?: string;
  mosque_city?: string | null;
  mosque_address?: string | null;
  title: string;
  category: string;
  content: string;
  author_name: string;
  image_url?: string | null;
  is_published: boolean;
  created_at: string;
  updated_at?: string;
}

export interface PlatformArticlesRecap {
  articles: MosqueArticle[];
  stats: {
    total_articles: number;
    published_articles: number;
    draft_articles: number;
    contributing_mosques: number;
    by_category: Record<string, number>;
  };
}

export type InventoryCondition = 'baik' | 'rusak_ringan' | 'rusak_berat';
export type InventoryReportStatus = 'DRAFT' | 'FINAL';

export interface InventoryItem {
  id?: string;
  report_id?: string;
  item_name: string;
  quantity: string;
  condition_status: InventoryCondition;
  notes?: string | null;
  sort_order?: number;
}

export interface InventoryReport {
  id: string;
  mosque_id: string;
  mosque_name?: string;
  takmir_leader?: string;
  location: string;
  inspection_date: string;
  status: InventoryReportStatus;
  inspector_name?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  item_count: number;
  total_quantity: number;
  count_baik: number;
  count_rusak_ringan: number;
  count_rusak_berat: number;
  items?: InventoryItem[];
}

export interface InventorySummary {
  total_items: number;
  total_recorded_rows: number;
  total_quantity: number;
  count_baik: number;
  count_rusak_ringan: number;
  count_rusak_berat: number;
  locations: string[];
}

export interface PlatformHealthScoreItem {
  key: string;
  label: string;
  score: number;
  max_score: number;
  detail: string;
}

export interface PlatformLatencyWindow {
  window: string;
  requests: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  errors: number;
}

export interface PlatformPortalTrafficItem {
  name: string;
  requests: number;
  errors: number;
  avgLatencyMs: number;
}

export interface PlatformRecentRequestLog {
  method: string;
  path: string;
  portal: string;
  status_code: number;
  latency_ms: number;
  timestamp: string;
}

export interface PlatformPerformanceReport {
  checked_at: string;
  environment: string;
  health_score: {
    score: number;
    status_label: string;
    status_tone: 'success' | 'warning' | 'danger';
    breakdown: PlatformHealthScoreItem[];
  };
  database: {
    connected: boolean;
    name: string;
    ping_ms: number;
    table_count: number;
    size_mb: number;
    approx_rows: number;
    threads_connected: number;
  };
  runtime: {
    uptime_seconds: number;
    node_version: string;
    platform: string;
    event_loop_lag_ms: number;
    cpu: {
      cores: number;
      model: string;
      load_avg_1m: number;
      load_avg_5m: number;
      estimated_usage_percent: number;
    };
    memory: {
      rss_mb: number;
      heap_used_mb: number;
      heap_total_mb: number;
      heap_usage_percent: number;
      os_total_mb: number;
      os_used_mb: number;
      os_free_mb: number;
      os_usage_percent: number;
    };
  };
  telemetry: {
    started_at: string;
    total_requests: number;
    requests_per_minute: number;
    success_rate_percent: number;
    status_counts: {
      s2xx: number;
      s3xx: number;
      s4xx: number;
      s5xx: number;
      success_total: number;
    };
    latency: {
      avg_ms: number;
      p50_ms: number;
      p95_ms: number;
      max_ms: number;
      sample_size: number;
      sla_target_ms: number;
    };
    latency_timeline: PlatformLatencyWindow[];
    portal_traffic: PlatformPortalTrafficItem[];
    recent_requests: PlatformRecentRequestLog[];
  };
  database_entities: {
    mosques: {
      total: number;
      active: number;
      inactive: number;
    };
    mosque_registrations: {
      total: number;
      pending: number;
      approved: number;
      rejected: number;
    };
    users: {
      total: number;
      admin_masjid: number;
      jamaah: number;
      admin_platform: number;
    };
    logins: {
      total: number;
      last_24h: number;
      by_role: Array<{ role: string; count: number }>;
    };
    records: {
      activities: number;
      announcements: number;
      articles: number;
      finances: number;
      zakat_records: number;
    };
  };
}

