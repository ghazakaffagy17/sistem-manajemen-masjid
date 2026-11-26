import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope, StudySession, StudySessionStatus } from '@/types';
import { toBool } from '@/utils/formatters';

export function mapStudySession(raw: Record<string, unknown>): StudySession {
  const statusRaw = String(raw.status ?? 'terjadwal').toLowerCase();
  const validStatuses: StudySessionStatus[] = [
    'terjadwal',
    'berlangsung',
    'selesai',
    'dibatalkan',
  ];
  const status = validStatuses.includes(statusRaw as StudySessionStatus)
    ? (statusRaw as StudySessionStatus)
    : 'terjadwal';

  return {
    id: String(raw.id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    ustaz_name: String(raw.ustaz_name ?? raw.ustadz_name ?? '-'),
    title: String(raw.title ?? 'Kajian'),
    category: String(raw.category ?? 'Kajian Umum'),
    session_date: String(raw.session_date ?? new Date().toISOString().split('T')[0]),
    time_start: String(raw.time_start ?? '18:30'),
    time_end: String(raw.time_end ?? '20:00'),
    location: String(raw.location ?? 'Ruang Utama Masjid'),
    description: raw.description ? String(raw.description) : null,
    is_public: toBool(raw.is_public, true),
    status,
    created_at: String(raw.created_at ?? new Date().toISOString()),
    mosque_name: raw.mosque_name ? String(raw.mosque_name) : undefined,
  };
}

export interface StudySessionPayload {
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
}

export const studySessionService = {
  async list(mosqueId: string): Promise<StudySession[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/mosques/${mosqueId}/study-sessions`,
    );
    return (res.data.data ?? []).map(mapStudySession);
  },

  async create(mosqueId: string, payload: StudySessionPayload): Promise<StudySession> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/study-sessions`,
      { ...payload, mosque_id: mosqueId },
    );
    return mapStudySession(res.data.data);
  },

  async update(
    mosqueId: string,
    sessionId: string,
    payload: StudySessionPayload,
  ): Promise<StudySession> {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/study-sessions/${sessionId}`,
      { ...payload, mosque_id: mosqueId },
    );
    return mapStudySession(res.data.data);
  },

  async remove(mosqueId: string, sessionId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}/study-sessions/${sessionId}`);
  },
};

