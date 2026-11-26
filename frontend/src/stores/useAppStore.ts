import { create } from 'zustand';
import type { MosqueAccessRequest } from '@/types';

export interface ToastItem {
  id: string;
  message: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}

interface AppState {
  selectedMosqueId: string;
  toasts: ToastItem[];
  accessRequests: MosqueAccessRequest[];
  setSelectedMosqueId: (mosqueId: string) => void;
  pushToast: (message: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
  addAccessRequest: (req: Omit<MosqueAccessRequest, 'id' | 'status' | 'created_at' | 'submitted_at'>) => MosqueAccessRequest;
}

const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const useAppStore = create<AppState>((set) => ({
  selectedMosqueId: 'seed-mosque-alfalah-0001',
  toasts: [],
  accessRequests: [],

  setSelectedMosqueId: (mosqueId) => set({ selectedMosqueId: mosqueId }),

  pushToast: (message, variant = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts, { id, message, variant }],
    }));
    const timer = setTimeout(() => {
      toastTimers.delete(id);
      set((state) => ({
        toasts: state.toasts.filter((item) => item.id !== id),
      }));
    }, 4500);
    toastTimers.set(id, timer);
  },

  dismissToast: (id) => {
    const existing = toastTimers.get(id);
    if (existing) {
      clearTimeout(existing);
      toastTimers.delete(id);
    }
    set((state) => ({
      toasts: state.toasts.filter((item) => item.id !== id),
    }));
  },

  addAccessRequest: (payload) => {
    const now = new Date().toISOString();
    const entry: MosqueAccessRequest = {
      ...payload,
      id: `req-${Date.now()}`,
      status: 'PENDING',
      created_at: now,
      submitted_at: now,
    };
    set((state) => ({
      accessRequests: [entry, ...state.accessRequests],
    }));
    return entry;
  },
}));

