import type { ReactNode } from 'react';
import { getServerSession } from '@/features/auth/server';
import { getServerLanguage } from '@/i18n/server';
import { ClientProviders } from './client-providers';

/**
 * Reads the session and language cookies once per request and hands them to
 * the client providers, so the first paint already shows the right user
 * and language. Must render inside <Suspense> (request-time data).
 */
export async function AppProviders({ children }: { children: ReactNode }) {
  const [session, language] = await Promise.all([getServerSession(), getServerLanguage()]);

  return (
    <ClientProviders initialSession={session} initialLanguage={language}>
      {children}
    </ClientProviders>
  );
}
