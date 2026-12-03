'use client';

import { useEffect, useState } from 'react';
import {
  applyLiquidGlassVars,
  DEFAULT_LIQUID_GLASS,
  loadLiquidGlass,
  subscribeLiquidGlass,
  type LiquidGlassSettings,
} from '@/lib/liquidGlass';

/**
 * Mounts the SVG refraction displacement filter used by iOS Liquid Glass surfaces
 * and keeps root CSS custom properties in sync with Liquid Glass Studio settings.
 */
export function LiquidGlassFilter() {
  const [settings, setSettings] = useState<LiquidGlassSettings>(DEFAULT_LIQUID_GLASS);

  useEffect(() => {
    const initial = loadLiquidGlass();
    setSettings(initial);
    applyLiquidGlassVars(initial);
    return subscribeLiquidGlass((next) => {
      setSettings(next);
      applyLiquidGlassVars(next);
    });
  }, []);

  const scale = settings.enabled ? settings.refraction : 0;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
      style={{ position: 'absolute', width: 0, height: 0 }}
    >
      <defs>
        <filter id="zantai-liquid-glass" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.012"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="2.5" result="smoothNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothNoise"
            scale={scale}
            xChannelSelector="R"
            yChannelSelector="G"
            result="displaced"
          />
          <feSpecularLighting
            in="smoothNoise"
            surfaceScale="2"
            specularConstant={settings.specular}
            specularExponent="24"
            lightingColor="#ffffff"
            result="spec"
          >
            <fePointLight x="-200" y="-200" z="300" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip" />
          <feComposite in="displaced" in2="specClip" operator="arithmetic" k1="0" k2="1" k3="0.18" k4="0" />
        </filter>
      </defs>
    </svg>
  );
}
