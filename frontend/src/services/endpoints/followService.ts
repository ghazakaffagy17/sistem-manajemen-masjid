import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope, FeedItem, MosqueFollowItem } from '@/types';
import { toNumber } from '@/utils/formatters';

export function mapFollowMosque(raw: Record<string, unknown>): MosqueFollowItem {
  const id = String(raw.id ?? raw.mosque_id ?? '');
  return {
    id,
    mosque_id: id,
    name: String(raw.name ?? raw.mosque_name ?? ''),
    type: raw.type ? String(raw.type) : raw.mosque_type ? String(raw.mosque_type) : null,
    city: raw.city ? String(raw.city) : null,
    province: raw.province ? String(raw.province) : null,
    address: raw.address ? String(raw.address) : null,
    description: raw.description ? String(raw.description) : null,
    takmir_leader: raw.takmir_leader ? String(raw.takmir_leader) : null,
    bank_name: raw.bank_name ? String(raw.bank_name) : null,
    bank_account: raw.bank_account ? String(raw.bank_account) : null,
    qris_image: (raw.qris_image as string | null | undefined) ?? null,
    follower_count: toNumber(raw.follower_count, 0),
    is_following: true,
    followed_at: raw.followed_at ? String(raw.followed_at) : null,
  };
}

export function mapFeedItem(raw: Record<string, unknown>): FeedItem {
  return {
    type: String(raw.type ?? 'announcement'),
    id: String(raw.id ?? ''),
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    mosque_name: String(raw.mosque_name ?? ''),
    mosque_city: raw.mosque_city ? String(raw.mosque_city) : null,
    created_at: String(raw.created_at ?? new Date().toISOString()),
  };
}

export const followService = {
  async follow(mosqueId: string): Promise<void> {
    await axiosClient.post(`/follows/${mosqueId}`);
  },

  async unfollow(mosqueId: string): Promise<void> {
    await axiosClient.delete(`/follows/${mosqueId}`);
  },

  async getMyMosques(): Promise<MosqueFollowItem[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      '/follows/my-mosques',
    );
    return (res.data.data ?? []).map(mapFollowMosque);
  },

  async checkFollowing(mosqueId: string): Promise<boolean> {
    const res = await axiosClient.get<ApiEnvelope<{ is_following?: boolean }>>(
      `/follows/check/${mosqueId}`,
    );
    return Boolean(res.data.data?.is_following);
  },

  async getFeed(): Promise<FeedItem[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>('/follows/feed');
    return (res.data.data ?? []).map(mapFeedItem);
  },
};

