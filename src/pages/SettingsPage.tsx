import { useId } from 'react';
import { Settings, Palette, Monitor, Bell, RotateCcw } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useThemeStore } from '@/store/useThemeStore';
import { useAppStore } from '@/store/useAppStore';
import { COLOR_SCHEMES, THEME_PRESETS } from '@/types/theme';
import type { ColorScheme, ThemeMode } from '@/types/theme';

const SCHEME_LABELS: Record<ColorScheme, string> = {
  default: 'Default',
  green: 'Green',
  blue: 'Blue',
  purple: 'Purple',
  orange: 'Orange',
  teal: 'Teal',
  custom: 'Custom',
  minimal: THEME_PRESETS.minimal?.label ?? 'Minimal',
  ocean: THEME_PRESETS.ocean?.label ?? 'Ocean',
  galaxy: THEME_PRESETS.galaxy?.label ?? 'Galaxy',
};

export function SettingsPage() {
  const { config: themeConfig, setMode, setColorScheme, setCompactMode, setReducedMotion, setHighContrast, setFontSize, reset: resetTheme } = useThemeStore();
  const { notificationsEnabled, soundEnabled, compactMode, setNotificationsEnabled, setSoundEnabled, setCompactMode: setAppCompact, reset: resetApp } = useAppStore();

  const themeModes: { value: ThemeMode; label: string }[] = [
    { value: 'dark', label: 'Dark' },
    { value: 'light', label: 'Light' },
    { value: 'system', label: 'System' },
  ];

  const fontSizes: { value: 'small' | 'medium' | 'large'; label: string }[] = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
  ];

  const handleReset = () => {
    if (window.confirm('Reset all settings to defaults?')) {
      resetTheme();
      resetApp();
    }
  };

  return (
    <div className="p-4 space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-muted-foreground">Customize your experience</p>
        </div>
      </div>

      {/* Theme Section */}
      <div className="rounded-xl border border-border p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Appearance</h2>
        </div>

        {/* Theme Mode */}
        <fieldset>
          <legend className="text-xs text-muted-foreground mb-2 block">Theme</legend>
          <div className="flex gap-2">
            {themeModes.map((mode) => (
              <label
                key={mode.value}
                className={cn(
                  'flex-1 cursor-pointer',
                  themeConfig.mode === mode.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <input
                  type="radio"
                  name="theme-mode"
                  value={mode.value}
                  checked={themeConfig.mode === mode.value}
                  onChange={() => setMode(mode.value)}
                  className="peer sr-only"
                />
                <span className="flex justify-center px-3 py-2 text-sm rounded-lg border transition-colors peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">{mode.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Color Scheme */}
        <fieldset>
          <legend className="text-xs text-muted-foreground mb-2 block">Color Scheme</legend>
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(COLOR_SCHEMES) as ColorScheme[]).map((scheme) => {
              const preset = THEME_PRESETS[scheme];
              return (
                <label
                  key={scheme}
                  className={cn(
                    'cursor-pointer',
                    themeConfig.colorScheme === scheme
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  <input
                    type="radio"
                    name="color-scheme"
                    value={scheme}
                    checked={themeConfig.colorScheme === scheme}
                    onChange={() => setColorScheme(scheme)}
                    className="peer sr-only"
                  />
                  <span className="flex flex-col items-center gap-1.5 px-3 py-2 text-[11px] rounded-lg border border-border transition-colors peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                    {preset ? (
                      <span className="flex gap-1">
                        {preset.swatches.map((swatch) => (
                          <span
                            key={swatch}
                            className="size-3 rounded-full border border-border"
                            style={{ backgroundColor: swatch }}
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                    ) : null}
                    {SCHEME_LABELS[scheme]}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Font Size */}
        <fieldset>
          <legend className="text-xs text-muted-foreground mb-2 block">Font Size</legend>
          <div className="flex gap-2">
            {fontSizes.map((size) => (
              <label
                key={size.value}
                className={cn(
                  'flex-1 cursor-pointer',
                  themeConfig.fontSize === size.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <input
                  type="radio"
                  name="font-size"
                  value={size.value}
                  checked={themeConfig.fontSize === size.value}
                  onChange={() => setFontSize(size.value)}
                  className="peer sr-only"
                />
                <span className="flex justify-center px-3 py-2 text-sm rounded-lg border transition-colors peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">{size.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Toggles */}
        <div className="space-y-3">
          <ToggleRow
            label="Compact Mode"
            description="Reduce spacing and padding"
            checked={themeConfig.compactMode}
            onChange={setCompactMode}
          />
          <ToggleRow
            label="Reduced Motion"
            description="Minimize animations"
            checked={themeConfig.reducedMotion}
            onChange={setReducedMotion}
          />
          <ToggleRow
            label="High Contrast"
            description="Increase text contrast"
            checked={themeConfig.highContrast}
            onChange={setHighContrast}
          />
        </div>
      </div>

      {/* Preferences Section */}
      <div className="rounded-xl border border-border p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Monitor className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Preferences</h2>
        </div>

        <div className="space-y-3">
          <ToggleRow
            label="Compact Sidebar"
            description="Use collapsed sidebar by default"
            checked={compactMode}
            onChange={setAppCompact}
          />
        </div>
      </div>

      {/* Notifications Section */}
      <div className="rounded-xl border border-border p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Notifications</h2>
        </div>

        <div className="space-y-3">
          <ToggleRow
            label="Enable Notifications"
            description="Show browser notifications"
            checked={notificationsEnabled}
            onChange={setNotificationsEnabled}
          />
          <ToggleRow
            label="Sound Effects"
            description="Play sounds for alerts"
            checked={soundEnabled}
            onChange={setSoundEnabled}
          />
        </div>
      </div>

      {/* Reset Section */}
      <div className="rounded-xl border border-border p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">Reset Settings</h2>
            <p className="text-xs text-muted-foreground">Restore all settings to defaults</p>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-border text-red-500 hover:bg-red-500/10 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  const inputId = useId();
  return (
    <div className="flex items-center justify-between">
      <label htmlFor={inputId} className="cursor-pointer">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </label>
      <label htmlFor={inputId} className="relative inline-flex items-center cursor-pointer">
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="relative w-10 h-5 rounded-full bg-muted transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring" aria-hidden="true">
          <span
            className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5"
            aria-hidden="true"
          />
        </span>
      </label>
    </div>
  );
}