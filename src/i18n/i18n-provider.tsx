'use client';

import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { COOKIE_KEYS } from '@/config/storage-keys';
import { appCookies } from '@/lib/cookies';
import type { Language } from './config';
import { MESSAGES } from './messages';

type TranslateFn = (key: string) => string;

interface I18nContextValue {
  language: Language;
  t: TranslateFn;
  setLanguage: (language: Language) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/** Language preference lasts a year; it isn't tied to the login session. */
const LANGUAGE_COOKIE_DAYS = 365;

export function I18nProvider({ initialLanguage, children }: { initialLanguage: Language; children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [language, setLanguageState] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    (next: Language) => {
      appCookies.set(COOKIE_KEYS.language, next, LANGUAGE_COOKIE_DAYS);
      setLanguageState(next);
      // Server Components read the cookie too, so re-render them.
      router.refresh();
      // API replies are language-specific (language_code is read from the cookie per request): reload what is on screen.
      void queryClient.invalidateQueries();
    },
    [router, queryClient],
  );

  const value = useMemo<I18nContextValue>(() => {
    const messages = MESSAGES[language];
    return {
      language,
      setLanguage,
      t: (key) => messages[key] ?? key,
    };
  }, [language, setLanguage]);

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n() {
  const context = use(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used inside <I18nProvider>');
  }
  return context;
}

/** Shorthand for components that only need `t`. */
export function useT() {
  return useI18n().t;
}
