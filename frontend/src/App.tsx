import React, { useEffect } from 'react';
import { IntroSplash } from '@/components/common/IntroSplash';
import { ToastContainer } from '@/components/common/ToastContainer';
import { AppRouter } from '@/routes/AppRouter';
import { authService } from '@/services/endpoints/authService';
import { useAppStore } from '@/stores/useAppStore';
import { normalizeUser, useAuthStore } from '@/stores/useAuthStore';

export const App: React.FC = () => {
  const token = useAuthStore((s) => s.token);
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setHydrated = useAuthStore((s) => s.setHydrated);
  const setSelectedMosqueId = useAppStore((s) => s.setSelectedMosqueId);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      if (!token) {
        if (active) setHydrated(true);
        return;
      }

      try {
        const rawUser = await authService.me();
        if (!active) return;
        const normalized = normalizeUser(rawUser);
        setUser(rawUser);
        if (normalized.mosque_id) {
          setSelectedMosqueId(normalized.mosque_id);
        }
      } catch {
        if (active) {
          clearSession();
        }
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, [token, setUser, clearSession, setHydrated, setSelectedMosqueId]);

  return (
    <>
      <AppRouter />
      <ToastContainer />
      <IntroSplash />
    </>
  );
};

export default App;

