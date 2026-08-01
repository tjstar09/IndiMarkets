/**
 * SettingsPage - User settings
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function SettingsPage() {
  return (
    <div className="p-4 space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Settings</h1>
        <span className="text-sm text-muted-foreground">Preferences</span>
      </div>
      <LoadingSkeleton type="settings" />
    </div>
  );
}