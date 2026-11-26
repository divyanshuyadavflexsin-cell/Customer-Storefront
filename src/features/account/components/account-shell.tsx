'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSignOut } from '@/components/layout/header/use-sign-out';
import { ROUTES } from '@/config/routes';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/cn';

type Section = 'profile' | 'address' | 'payment' | 'following';

/** Which left-bar entry is active and the page heading, from the URL. */
function sectionOf(pathname: string): { section: Section | null; title: string } {
  if (pathname.startsWith(ROUTES.userProfile) || pathname.startsWith(ROUTES.editProfile)) return { section: 'profile', title: 'My Profile' };
  if (pathname.startsWith(ROUTES.myAddress) || pathname.startsWith(ROUTES.addAddress) || pathname.startsWith('/myaccount/edit-address'))
    return { section: 'address', title: 'My Addresses' };
  if (pathname.startsWith(ROUTES.paymentMethods) || pathname.startsWith(ROUTES.addPaymentMethod)) return { section: 'payment', title: 'Payment Methods' };
  if (pathname.startsWith(ROUTES.followedStores)) return { section: 'following', title: 'Following' };
  return { section: null, title: 'My Account' };
}

const itemClassName =
  'group flex min-h-[42px] items-center px-[15px] py-2.5 text-[15px] leading-5 text-[#393939] hover:bg-[#fbf8f4] hover:text-[#346186] hover:no-underline';
const activeClassName = 'bg-[#fbf8f4] text-[#346186]';

/** Grey icon, swapped for the blue one on hover / when active (Angular: .lf-show / .lf-hide). */
function Icon({ name, active, hover = true }: { name: string; active?: boolean; hover?: boolean }) {
  return (
    <span className="mr-[7px] inline-flex w-[21px] shrink-0 justify-center" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- 21px static icons */}
      <img src={`/images/account/${name}.png`} alt="" className={cn(hover && (active ? 'hidden' : 'group-hover:hidden'))} />
      {hover && (
        // eslint-disable-next-line @next/next/no-img-element -- 21px static icons
        <img src={`/images/account/${name}-hover.png`} alt="" className={active ? 'inline' : 'hidden group-hover:inline'} />
      )}
    </span>
  );
}

function LeftBar({ section }: { section: Section | null }) {
  const t = useT();
  const { signOut, pending } = useSignOut();
  const accountLinks: { href: string; label: string; icon: string; key?: Section; hover?: boolean }[] = [
    { href: ROUTES.ordersHistory, label: 'My Orders', icon: 'icon11' },
    { href: ROUTES.editProfile, label: 'My Profile', icon: 'icon12', key: 'profile' },
    { href: ROUTES.myAddress, label: 'My Address', icon: 'icon13', key: 'address' },
    { href: ROUTES.paymentMethods, label: 'Payment Methods', icon: 'icon14', key: 'payment' },
    { href: ROUTES.reorder, label: 'Reorder Items', icon: 'icon15' },
    { href: ROUTES.followedStores, label: 'Following', icon: 'following', key: 'following', hover: false },
  ];
  const box = 'overflow-hidden rounded-t-[5px] border border-[#e2e2e2]';
  const heading = 'bg-[#e2e2e2] px-[15px] py-2.5 text-[15px] leading-6 font-semibold';

  return (
    <nav aria-label={t('My Account')}>
      <div className={box}>
        <h2 className={heading}>{t('Account')}</h2>
        <ul>
          {accountLinks.map((link) => {
            const active = link.key !== undefined && link.key === section;
            return (
              <li key={link.href}>
                <Link href={link.href} aria-current={active ? 'page' : undefined} className={cn(itemClassName, active && activeClassName)}>
                  <Icon name={link.icon} active={active} hover={link.hover} />
                  {t(link.label)}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={cn(box, 'mt-4')}>
        <h2 className={heading}>{t('Help & Settings')}</h2>
        <ul>
          <li>
            <Link href={ROUTES.termsOfUse} className={itemClassName}>
              <Icon name="icon16" />
              {t('Terms of use')}
            </Link>
          </li>
          <li>
            {/* No page yet (Angular linked to javascript:;, the footer has no link either). */}
            <span className={itemClassName}>
              <Icon name="icon17" />
              {t('Contact US')}
            </span>
          </li>
          <li>
            {/* No page yet (Angular linked to javascript:;, the footer has no link either). */}
            <span className={itemClassName}>
              <Icon name="icon18" />
              {t('Help')}
            </span>
          </li>
          <li>
            <button type="button" disabled={pending} onClick={signOut} className={cn(itemClassName, 'w-full cursor-pointer text-left disabled:opacity-60')}>
              <Icon name="icon19" />
              {t('Sign Out')}
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

/** My Account frame: heading, left bar and page content (Angular: .prf-sec + app-left-bar). */
export function AccountShell({ children }: { children: ReactNode }) {
  const t = useT();
  const { section, title } = sectionOf(usePathname());
  return (
    <section className="py-[60px] max-lg:py-8">
      <div className="bs-container">
        <h1 className="mb-5 text-[17px] leading-6 font-semibold">{t(title)}</h1>
        {/* Bootstrap row: col-12 col-lg-3 + col-12 col-lg-9. */}
        <div className="-mx-[15px] flex flex-wrap">
          <div className="w-full px-[15px] max-lg:mb-6 lg:w-1/4">
            <LeftBar section={section} />
          </div>
          <div className="w-full min-w-0 px-[15px] lg:w-3/4">{children}</div>
        </div>
      </div>
    </section>
  );
}
