import { env } from '@/config/env';
import type { ProductSummary } from './types';

/**
 * Absolute URL for an uploaded image file name, or null. Files live in
 * /storage/store_documents/ unless the API names another folder (`*_dir_name`).
 */
export function storageImageUrl(fileName: string | null | undefined, dirName?: string | null) {
  if (!fileName) return null;
  if (/^https?:\/\//.test(fileName)) return fileName;
  const base = dirName ? new URL(`../${encodeURIComponent(dirName)}/`, env.storageUrl).toString() : env.storageUrl;
  return `${base}${encodeURIComponent(fileName)}`;
}

/**
 * Price the way Angular printed it: "$" + the value as sent ("375.00" from the
 * API, 85 from Algolia), no thousands separator. Computed numbers get 2 decimals.
 */
export function formatPrice(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'string') return Number.isNaN(Number.parseFloat(value)) ? '' : `$${value.trim()}`;
  return Number.isNaN(value) ? '' : `$${value.toFixed(2)}`;
}

/** Current price and, when discounted, the original price to strike through. */
export function productPricing(product: Pick<ProductSummary, 'price' | 'discount_price'>) {
  // Angular showed discount_price whenever the API sent one, even "0.00".
  const discounted = product.discount_price !== null && product.discount_price !== undefined && product.discount_price !== '';
  return discounted
    ? { current: formatPrice(product.discount_price), original: formatPrice(product.price) }
    : { current: formatPrice(product.price), original: null };
}

export function reviewCount(product: Pick<ProductSummary, 'total_review' | 'total_reviews'>) {
  return product.total_review ?? product.total_reviews ?? 0;
}

/** "3,7" -> [3, 7] */
export function parseListIds(value: string | null | undefined) {
  return (value ?? '')
    .split(',')
    .map((id) => Number.parseInt(id, 10))
    .filter((id) => !Number.isNaN(id));
}
