/**
 * Les réglages de la personne sur cet appareil : mode simplifié (Figma › Navigation web).
 * Dans HermesCRM, ce réglage sera stocké côté API pour suivre la personne partout.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface Preferences {
  simplified: boolean;
  setSimplified(next: boolean): void;
}

const PreferencesContext = createContext<Preferences | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [simplified, setSimplified] = useState(false);
  const value = useMemo(() => ({ simplified, setSimplified }), [simplified]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): Preferences {
  const value = useContext(PreferencesContext);
  if (value === null) throw new Error('usePreferences doit être appelé sous <PreferencesProvider>');
  return value;
}
