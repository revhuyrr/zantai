'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_LIQUID_GLASS,
  LIQUID_GLASS_PRESETS,
  loadLiquidGlass,
  saveLiquidGlass,
  type LiquidGlassPresetId,
  type LiquidGlassSettings,
} from '@/lib/liquidGlass';
import {
  DEFAULT_READER_EXTRAS,
  getGestureNavEnabled,
  getHapticsEnabled,
  getServerUrl,
  loadReaderExtras,
  saveReaderExtras,
  setGestureNavEnabled,
  setHapticsEnabled,
  setServerUrl,
  triggerHaptic,
  type ReaderExtras,
} from '@/lib/serverUrl';
import { RowBlock, RowGroup, SegmentedRow, SwitchRow } from '@/components/settings';
import { useToast } from '@/components/Toast';
import { t as tr } from '@/lib/i18n';

const PRESET_LABELS: Array<{ id: Exclude<LiquidGlassPresetId, 'custom'>; label: string }> = [
  { id: 'tahoe', label: 'Tahoe Clear' },
  { id: 'obsidian', label: 'Obsidian' },
  { id: 'prism', label: 'Prism' },
  { id: 'minimal', label: 'Minimal' },
];

export function LiquidGlassStudioCard() {
  const [lg, setLg] = useState<LiquidGlassSettings>(DEFAULT_LIQUID_GLASS);

  useEffect(() => {
    setLg(loadLiquidGlass());
  }, []);

  const update = (patch: Partial<LiquidGlassSettings>, markCustom = true) => {
    const next: LiquidGlassSettings = {
      ...lg,
      ...patch,
      preset: markCustom && !('preset' in patch) ? 'custom' : (patch.preset ?? lg.preset),
    };
    setLg(next);
    saveLiquidGlass(next);
  };

  const pickPreset = (preset: Exclude<LiquidGlassPresetId, 'custom'>) => {
    triggerHaptic(10);
    update({ preset, ...LIQUID_GLASS_PRESETS[preset], enabled: true }, false);
  };

  return (
    <RowGroup
      id="liquid-glass-studio"
      title={tr('iOS Liquid Glass Studio')}
      description={tr('Real-time refraction, specular glare and frosted iOS glass controls powered by liquid-glass-studio.')}
    >
      <SwitchRow
        id="lg-enabled"
        label={tr('Enable iOS Liquid Glass UI')}
        help={tr('Applies refractive glass surfaces, specular rims and frosted blur across navigation and overlays.')}
        on={lg.enabled}
        onChange={(enabled) => { triggerHaptic(10); update({ enabled }, false); }}
      />
      {lg.enabled && (
        <>
          <SwitchRow
            id="lg-dock"
            label={tr('iOS Floating Glass Dock')}
            help={tr('Renders the mobile navigation bar as a floating refractive pill dock.')}
            on={lg.floatingDock}
            onChange={(floatingDock) => { triggerHaptic(10); update({ floatingDock }, false); }}
          />
          <RowBlock>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-fog-100">{tr('Glass preset')}</span>
              <span className="text-xs text-fog-400">{lg.preset === 'custom' ? tr('Custom') : lg.preset}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_LABELS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => pickPreset(p.id)}
                  className={`chip text-xs ${lg.preset === p.id ? 'chip-active' : ''}`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <SliderControl label={tr('Blur')} value={lg.blur} min={8} max={40} step={1} unit="px"
                onChange={(blur) => update({ blur })} />
              <SliderControl label={tr('Refraction')} value={lg.refraction} min={0} max={40} step={1}
                onChange={(refraction) => update({ refraction })} />
              <SliderControl label={tr('Specular glare')} value={Math.round(lg.specular * 100)} min={0} max={100} step={2} unit="%"
                onChange={(v) => update({ specular: v / 100 })} />
              <SliderControl label={tr('Glare angle')} value={lg.glareAngle} min={0} max={360} step={5} unit="°"
                onChange={(glareAngle) => update({ glareAngle })} />
              <SliderControl label={tr('Tint opacity')} value={Math.round(lg.tintOpacity * 100)} min={15} max={85} step={2} unit="%"
                onChange={(v) => update({ tintOpacity: v / 100 })} />
              <SliderControl label={tr('Saturation')} value={Math.round(lg.saturation * 100)} min={100} max={220} step={5} unit="%"
                onChange={(v) => update({ saturation: v / 100 })} />
            </div>

            <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/10 p-4"
              style={{ background: 'radial-gradient(circle at 20% 20%, rgb(var(--accent) / 0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(34, 211, 238, 0.35), transparent 55%), #090910' }}>
              <div className="glass liquid-glass-pill flex items-center justify-between rounded-2xl px-4 py-3">
                <div>
                  <div className="text-xs font-semibold text-fog-50">{tr('Zantai Liquid Glass Preview')}</div>
                  <div className="text-[11px] text-fog-300">{`${lg.blur}px blur · ${lg.refraction} refraction · ${Math.round(lg.specular * 100)}% glare`}</div>
                </div>
                <span className="rounded-full bg-accent/25 px-2.5 py-1 text-[11px] font-semibold text-accent">iOS UI</span>
              </div>
            </div>
          </RowBlock>
        </>
      )}
    </RowGroup>
  );
}

function SliderControl({
  label, value, min, max, step, unit = '', onChange,
}: {
  label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (n: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-fog-300">{label}</span>
        <span className="font-mono text-fog-100 tabular-nums">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer accent-[rgb(var(--accent))]"
      />
    </label>
  );
}

export function MobileApkOptionsCard() {
  const toast = useToast();
  const [url, setUrl] = useState('');
  const [haptics, setHaptics] = useState(true);
  const [gestures, setGestures] = useState(true);

  useEffect(() => {
    setUrl(getServerUrl());
    setHaptics(getHapticsEnabled());
    setGestures(getGestureNavEnabled());
  }, []);

  const saveUrl = () => {
    setServerUrl(url);
    triggerHaptic(15);
    toast(url.trim() ? tr('Server URL saved. Reloading…') : tr('Using default same-origin server.'), 'success');
    if (url.trim()) {
      setTimeout(() => window.location.reload(), 450);
    }
  };

  return (
    <RowGroup
      id="mobile-apk-options"
      title={tr('Mobile & APK options')}
      description={tr('Configure your Zantai server endpoint, haptics and touch gestures for the Android APK and mobile web.')}
    >
      <RowBlock>
        <label htmlFor="zantai-server-url" className="block text-sm font-medium text-fog-100">
          {tr('Custom Zantai Server URL')}
        </label>
        <p className="mt-0.5 text-xs text-fog-400">
          {tr('Leave empty when using the web app directly. Set your self-hosted server URL when running inside the Android APK.')}
        </p>
        <div className="mt-2.5 flex gap-2">
          <input
            id="zantai-server-url"
            type="url"
            placeholder="https://zantai.yourdomain.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="field flex-1 text-sm"
          />
          <button type="button" onClick={saveUrl} className="btn-accent px-4 py-2 text-xs font-semibold">
            {tr('Save')}
          </button>
        </div>
      </RowBlock>
      <SwitchRow
        id="mobile-haptics"
        label={tr('Haptic feedback')}
        help={tr('Subtle vibration on tab switches, chapter actions and glass controls.')}
        on={haptics}
        onChange={(next) => {
          setHaptics(next);
          setHapticsEnabled(next);
          if (next) triggerHaptic(14);
        }}
      />
      <SwitchRow
        id="mobile-gestures"
        label={tr('Swipe gesture navigation')}
        help={tr('Enable edge-swipe back and quick chapter scrubbing gestures on touchscreens.')}
        on={gestures}
        onChange={(next) => {
          setGestures(next);
          setGestureNavEnabled(next);
          triggerHaptic(10);
        }}
      />
    </RowGroup>
  );
}

export function ReaderExtrasGroup() {
  const [extras, setExtras] = useState<ReaderExtras>(DEFAULT_READER_EXTRAS);

  useEffect(() => {
    const loaded = loadReaderExtras();
    setExtras(loaded);
    document.documentElement.toggleAttribute('data-high-contrast-ink', loaded.highContrastInk);
  }, []);

  const update = (patch: Partial<ReaderExtras>) => {
    const next = { ...extras, ...patch };
    setExtras(next);
    saveReaderExtras(next);
  };

  return (
    <RowGroup
      id="reader-extras"
      title={tr('Zantai Reader Extras')}
      description={tr('Additional playback and display enhancements for manga and webtoons.')}
    >
      <RowBlock>
        <SliderControl
          label={tr('Default auto-scroll speed')}
          value={extras.autoScrollSpeed}
          min={1}
          max={10}
          step={1}
          unit="x"
          onChange={(autoScrollSpeed) => update({ autoScrollSpeed })}
        />
      </RowBlock>
      <SegmentedRow
        id="double-tap-zoom"
        label={tr('Double-tap zoom level')}
        value={String(extras.doubleTapZoom)}
        options={[
          { value: '1.5', label: '1.5x' },
          { value: '2', label: '2.0x' },
          { value: '2.5', label: '2.5x' },
        ]}
        onChange={(v) => { triggerHaptic(10); update({ doubleTapZoom: Number(v) }); }}
      />
      <SwitchRow
        id="high-contrast-ink"
        label={tr('High-contrast ink boost')}
        help={tr('Slightly deepens blacks and sharpens line art on scanned manga pages.')}
        on={extras.highContrastInk}
        onChange={(highContrastInk) => { triggerHaptic(10); update({ highContrastInk }); }}
      />
    </RowGroup>
  );
}
