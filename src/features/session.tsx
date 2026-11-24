/**
 * ÉTAPE 5 — La session.
 *
 * Dans HermesCRM, tout ça existe déjà (`features/auth/session.tsx`) et parle à la vraie
 * API. Ici c'est la même interface, branchée sur le faux serveur, pour que les écrans
 * de connexion s'écrivent de la même façon.
 */
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { ApiResult } from '@/errors/problem';
import { mockServer, type SessionInfo } from '@/mock-api/server';
import { setAuthProblemHandler } from '@/services/query-client';

interface SessionValue {
  session: SessionInfo | null;
  signIn(email: string, password: string): Promise<ApiResult<SessionInfo>>;
  signInWith(method: 'google' | 'microsoft'): Promise<ApiResult<SessionInfo>>;
  changePassword(next: string): Promise<ApiResult<SessionInfo>>;
  signOut(): void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<SessionInfo | null>(null);

  // L'API refuse la session (expirée, révoquée…) → on l'oublie ; les gardes de navigation
  // (étape 4) renvoient alors d'elles-mêmes vers la connexion.
  useEffect(() => {
    setAuthProblemHandler((reaction) => {
      if (reaction === 'sign-in') {
        queryClient.clear();
        setSession(null);
      } else {
        setSession((s) => (s === null ? s : { ...s, state: 'password_change_required' }));
      }
    });
  }, [queryClient]);

  const value = useMemo<SessionValue>(() => {
    const keep = async (result: Promise<ApiResult<SessionInfo>>) => {
      const r = await result;
      if (r.ok) setSession(r.data);
      return r;
    };
    return {
      session,
      signIn: (email, password) => keep(mockServer.signIn(email, password)),
      signInWith: (method) => keep(mockServer.signInWith(method)),
      changePassword: (next) => keep(mockServer.changePassword(next)),
      signOut() {
        mockServer.signOut();
        // Plus rien de la personne précédente ne doit rester affiché.
        queryClient.clear();
        setSession(null);
      },
    };
  }, [session, queryClient]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (value === null) throw new Error('useSession doit être appelé sous <SessionProvider>');
  return value;
}
