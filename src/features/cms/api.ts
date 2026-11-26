import { api } from '@/lib/api/client';
import { ENDPOINTS } from '@/lib/api/endpoints';
import type { ApiResponse } from '@/lib/api/types';

/** A CMS page managed from the admin panel (About us, careers, ...). */
export interface CmsPage {
  id?: number;
  /** Slug-like key, e.g. "about-us", "footer-content". */
  page: string;
  title: string;
  /** HTML from the admin panel. */
  content: string;
  is_active: string | number;
}

interface CmsResponse extends ApiResponse {
  data?: CmsPage[];
}

/** Not a linkable page: holds the footer blurb. */
export const FOOTER_CONTENT_PAGE = 'footer-content';

export const cmsApi = {
  /** Requires a signed-in user: the API redirects anonymous requests. */
  list: async () => (await api.get<CmsResponse>(ENDPOINTS.common.cms)).data ?? [],
};

export function isLinkableCmsPage(page: CmsPage) {
  return String(page.is_active) === '1' && !!page.title && page.page !== FOOTER_CONTENT_PAGE;
}
