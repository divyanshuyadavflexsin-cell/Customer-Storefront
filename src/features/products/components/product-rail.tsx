'use client';

import Link from 'next/link';
import { ROUTES } from '@/config/routes';
import { ProductCard } from './product-card';
import { ProductCardSkeleton, ProductGrid } from './product-grid';
import type { ProductSummary } from '../types';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/cn';

function RailHeader({ title, seeMoreHref }: { title: string; seeMoreHref?: string }) {
  const t = useT();
  return (
    <div className="mb-5 flex items-center justify-between border-b border-[#b4b7b7] pb-2.5">
      <h2 className="text-[23px] leading-7 font-bold tracking-[0.5px] text-text">{title}</h2>
      {seeMoreHref && (
        <Link href={seeMoreHref} className="text-[15px] tracking-[0.5px] text-[#0078ff] hover:underline">
          {t('See More')}
          <span className="sr-only">: {title}</span>
        </Link>
      )}
    </div>
  );
}

/** Titled product grid with a "See More" link (Angular: ProductListComponent). */
export function ProductRail({
  title,
  seeMoreKey,
  categorySlug,
  products,
  bestSeller,
  priority,
  className,
}: {
  title: string;
  /** "See More" listing key; omit to hide the link. */
  seeMoreKey?: string;
  /** Limits "See More" to this category; defaults to all departments. */
  categorySlug?: string;
  products: ProductSummary[];
  bestSeller?: boolean;
  priority?: boolean;
  className?: string;
}) {
  if (!products.length) return null;

  return (
    <section aria-label={title} className={cn('mt-[30px] bs-container', className)}>
      <RailHeader title={title} seeMoreHref={seeMoreKey ? ROUTES.browse(seeMoreKey, categorySlug) : undefined} />
      <ProductGrid>
        {products.map((product, index) => (
          <li key={product.id}>
            <ProductCard product={product} bestSeller={bestSeller} priority={priority && index < 4} />
          </li>
        ))}
      </ProductGrid>
    </section>
  );
}

export function ProductRailSkeleton() {
  return (
    <div className="mt-[30px] bs-container" aria-hidden>
      <div className="mb-5 h-8 w-48 animate-pulse rounded bg-neutral-200" />
      <ProductGrid>
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i}>
            <ProductCardSkeleton />
          </li>
        ))}
      </ProductGrid>
    </div>
  );
}
