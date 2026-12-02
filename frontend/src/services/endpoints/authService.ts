import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope, MosqueAccessRequest, UserRole } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterJemaahPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  mosque_id: string;
}

export interface RegisterMosquePayload {
  mosque_name: string;
  mosque_type: string;
  address: string;
  city: string;
  district?: string;
  province: string;
  postal_code?: string;
  contact_phone?: string;
  contact_email?: string;
  google_maps_url?: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
  admin_name: string;
  admin_email: string;
  admin_password: string;
  admin_phone: string;
}

export interface UpdateProfilePayload {
  name: string;
  phone?: string;
  email?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export interface ForgotPasswordPayload {
  email: string;
  role: UserRole;
}

export interface ForgotPasswordResponse {
  email: string;
  masked_email: string;
  user_name: string;
  role: string;
  reset_token: string;
  expires_in_minutes: number;
  verification_code_preview?: string;
}

export interface ResetPasswordPayload {
  email: string;
  reset_token: string;
  verification_code: string;
  new_password: string;
  confirm_password: string;
}

export interface RequestMosqueAccessPayload {
  mosque_id: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string;
  password: string;
  position: string;
  notes?: string;
}

export const authService = {
  async login(payload: LoginPayload) {
    const res = await axiosClient.post<
      ApiEnvelope<{ token: string; user: Record<string, unknown> }>
    >('/auth/login', payload);
    return res.data.data;
  },

  async me() {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>('/auth/me');
    return res.data.data;
  },

  async registerJemaah(payload: RegisterJemaahPayload) {
    const res = await axiosClient.post<
      ApiEnvelope<{ token: string; user: Record<string, unknown>; mosque?: Record<string, unknown> }>
    >('/auth/register', payload);
    return res.data.data;
  },

  async registerMosque(payload: RegisterMosquePayload) {
    const res = await axiosClient.post<
      ApiEnvelope<{ mosque_id: string; admin_id: string; status: string }>
    >('/auth/register-mosque', payload);
    return res.data;
  },

  async updateProfile(payload: UpdateProfilePayload) {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>('/auth/profile', payload);
    return res.data.data;
  },

  async changePassword(payload: ChangePasswordPayload) {
    const res = await axiosClient.post<ApiEnvelope<unknown>>('/auth/change-password', payload);
    return res.data;
  },

  async forgotPassword(payload: ForgotPasswordPayload) {
    const res = await axiosClient.post<ApiEnvelope<ForgotPasswordResponse>>(
      '/auth/forgot-password',
      payload,
    );
    return res.data.data;
  },

  async resetPassword(payload: ResetPasswordPayload) {
    const res = await axiosClient.post<ApiEnvelope<unknown>>('/auth/reset-password', payload);
    return res.data;
  },

  async requestMosqueAccess(payload: RequestMosqueAccessPayload): Promise<MosqueAccessRequest> {
    const res = await axiosClient.post<ApiEnvelope<MosqueAccessRequest>>(
      '/auth/request-mosque-access',
      payload,
    );
    return res.data.data;
  },
};

