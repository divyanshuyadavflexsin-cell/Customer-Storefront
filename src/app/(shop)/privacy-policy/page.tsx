import type { Metadata } from 'next';
import { PrivacyPolicyView } from '@/features/legal/legal-pages';

export const metadata: Metadata = { title: 'Privacy Policy', description: 'How Pantheia collects, uses and protects your personal data.' };

/** /privacy-policy (public) */
export default function Page() {
  return <PrivacyPolicyView />;
}
