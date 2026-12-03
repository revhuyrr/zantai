'use client';

/**
 * iOS Liquid Glass Studio state & CSS variable driver, inspired by
 * https://github.com/iyinchao/liquid-glass-studio.
 */

export type LiquidGlassPresetId = 'tahoe' | 'obsidian' | 'prism' | 'minimal' | 'custom';

export interface LiquidGlassSettings {
  enabled: boolean;
  preset: LiquidGlassPresetId;
  blur: number;        // 8..40 px
  saturation: number;  // 1.0..2.2
  refraction: number;  // 0..40 (SVG displacement scale)
  specular: number;    // 0..1 (rim & directional glare intensity)
  glareAngle: number;  // 0..360 deg
  tintOpacity: number; // 0.15..0.85
  floatingDock: boolean;
}

export const LIQUID_GLASS_PRESETS: Record<Exclude<LiquidGlassPresetId, 'custom'>, Omit<LiquidGlassSettings, 'enabled' | 'preset' | 'floatingDock'>> = {
  tahoe: {
    blur: 24,
    saturation: 1.75,
    refraction: 18,
    specular: 0.72,
    glareAngle: 135,
    tintOpacity: 0.42,
  },
  obsidian: {
    blur: 28,
    saturation: 1.45,
    refraction: 12,
    specular: 0.5,
    glareAngle: 145,
    tintOpacity: 0.65,
  },
  prism: {
    blur: 20,
    saturation: 2.05,
    refraction: 30,
    specular: 0.92,
    glareAngle: 120,
    tintOpacity: 0.34,
  },
  minimal: {
    blur: 14,
    saturation: 1.25,
    refraction: 4,
    specular: 0.32,
    glareAngle: 135,
    tintOpacity: 0.58,
  },
};

export const DEFAULT_LIQUID_GLASS: LiquidGlassSettings = {
  enabled: true,
  preset: 'tahoe',
  ...LIQUID_GLASS_PRESETS.tahoe,
  floatingDock: true,
};

const STORAGE_KEY = 'zantai.liquidGlass';
const EVENT_NAME = 'zantai:liquid-glass';

export function loadLiquidGlass(): LiquidGlassSettings {
  if (typeof window === 'undefined') return DEFAULT_LIQUID_GLASS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LIQUID_GLASS;
    const parsed = JSON.parse(raw) as Partial<LiquidGlassSettings>;
    return { ...DEFAULT_LIQUID_GLASS, ...parsed };
  } catch {
    return DEFAULT_LIQUID_GLASS;
  }
}

export function applyLiquidGlassVars(s: LiquidGlassSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (!s.enabled) {
    root.removeAttribute('data-liquid-glass');
    return;
  }
  root.setAttribute('data-liquid-glass', s.floatingDock ? 'dock' : 'on');
  root.style.setProperty('--lg-blur', `${s.blur}px`);
  root.style.setProperty('--lg-sat', String(s.saturation));
  root.style.setProperty('--lg-refraction', String(s.refraction));
  root.style.setProperty('--lg-specular', String(s.specular));
  root.style.setProperty('--lg-glare-angle', `${s.glareAngle}deg`);
  root.style.setProperty('--lg-tint-alpha', String(s.tintOpacity));
}

export function saveLiquidGlass(next: LiquidGlassSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch { /* ignore quota errors */ }
  applyLiquidGlassVars(next);
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
}

export function subscribeLiquidGlass(cb: (s: LiquidGlassSettings) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<LiquidGlassSettings>).detail;
    cb(detail ?? loadLiquidGlass());
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
