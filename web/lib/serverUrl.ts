'use client';

/**
 * Mobile / APK & Extra Reader preferences stored locally on the device.
 */

const SERVER_URL_KEY = 'zantai.serverUrl';
const HAPTICS_KEY = 'zantai.haptics';
const GESTURE_NAV_KEY = 'zantai.gestureNav';
const READER_EXTRAS_KEY = 'zantai.readerExtras';

export interface ReaderExtras {
  autoScrollSpeed: number; // 1..10
  doubleTapZoom: number;   // 1.5 | 2 | 2.5
  highContrastInk: boolean;
}

export const DEFAULT_READER_EXTRAS: ReaderExtras = {
  autoScrollSpeed: 3,
  doubleTapZoom: 2,
  highContrastInk: false,
};

export function getServerUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (localStorage.getItem(SERVER_URL_KEY) || '').trim().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function setServerUrl(url: string): void {
  if (typeof window === 'undefined') return;
  const clean = url.trim().replace(/\/+$/, '');
  try {
    if (clean) localStorage.setItem(SERVER_URL_KEY, clean);
    else localStorage.removeItem(SERVER_URL_KEY);
  } catch { /* ignore */ }
}

export function resolveApiUrl(path: string): string {
  if (!path.startsWith('/')) return path;
  const base = getServerUrl();
  return base ? `${base}${path}` : path;
}

export function getHapticsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(HAPTICS_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setHapticsEnabled(on: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HAPTICS_KEY, on ? '1' : '0');
  } catch { /* ignore */ }
}

export function triggerHaptic(ms = 12): void {
  if (typeof navigator === 'undefined' || !getHapticsEnabled()) return;
  try {
    navigator.vibrate?.(ms);
  } catch { /* ignore */ }
}

export function getGestureNavEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(GESTURE_NAV_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setGestureNavEnabled(on: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GESTURE_NAV_KEY, on ? '1' : '0');
  } catch { /* ignore */ }
}

export function loadReaderExtras(): ReaderExtras {
  if (typeof window === 'undefined') return DEFAULT_READER_EXTRAS;
  try {
    const raw = localStorage.getItem(READER_EXTRAS_KEY);
    if (!raw) return DEFAULT_READER_EXTRAS;
    return { ...DEFAULT_READER_EXTRAS, ...(JSON.parse(raw) as Partial<ReaderExtras>) };
  } catch {
    return DEFAULT_READER_EXTRAS;
  }
}

export function saveReaderExtras(next: ReaderExtras): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(READER_EXTRAS_KEY, JSON.stringify(next));
    document.documentElement.toggleAttribute('data-high-contrast-ink', next.highContrastInk);
  } catch { /* ignore */ }
}
