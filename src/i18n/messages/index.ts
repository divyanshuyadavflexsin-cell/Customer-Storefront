import type { Language } from '../config';
import en from './en.json';
import es from './es.json';

/**
 * Keys are the English source strings, the same scheme ngx-translate used,
 * so the JSON files are copied from the Angular app unchanged.
 */
export type Messages = Record<string, string>;

export const MESSAGES: Record<Language, Messages> = { en, es };
