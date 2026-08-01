import { Settings, Palette, Monitor, Bell, RotateCcw } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useThemeStore } from '@/store/useThemeStore';
import { useAppStore } from '@/store/useAppStore';
import { COLOR_SCHEMES } from '@/types/theme';
import type { ColorScheme, ThemeMode } from '@/types/theme';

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
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">Theme</label>
          <div className="flex gap-2">
            {themeModes.map((mode) => (
              <button
                key={mode.value}
                onClick={() => setMode(mode.value)}
                className={cn(
                  'flex-1 px-3 py-2 text-sm rounded-lg border transition-colors',
                  themeConfig.mode === mode.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Color Scheme */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">Color Scheme</label>
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(COLOR_SCHEMES) as ColorScheme[]).map((scheme) => (
              <button
                key={scheme}
                onClick={() => setColorScheme(scheme)}
                className={cn(
                  'px-3 py-2 text-xs rounded-lg border transition-colors capitalize',
                  themeConfig.colorScheme === scheme
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {scheme}
              </button>
            ))}
          </div>
        </div>

        {/* Font Size */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">Font Size</label>
          <div className="flex gap-2">
            {fontSizes.map((size) => (
              <button
                key={size.value}
                onClick={() => setFontSize(size.value)}
                className={cn(
                  'flex-1 px-3 py-2 text-sm rounded-lg border transition-colors',
                  themeConfig.fontSize === size.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>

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
            onClick={() => { resetTheme(); resetApp(); }}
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
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          'relative w-10 h-5 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-muted'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform',
            checked && 'translate-x-5'
          )}
        />
      </button>
    </div>
  );
}
