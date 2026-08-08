import { Star, Trash2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useScreenerStore } from '@/store/useScreenerStore';

export function ScreenerPresets({ className }: { className?: string }) {
  const { presets, activePresetId, applyPreset, deletePreset } = useScreenerStore();

  return (
    <div className={cn('space-y-2', className)}>
      <h3 className="text-sm font-semibold">Presets</h3>
      <div className="space-y-1">
        {presets.map((preset) => (
          <button
            key={preset.id}
            onClick={() => applyPreset(preset.id)}
            className={cn(
              'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors group',
              activePresetId === preset.id
                ? 'bg-primary/10 text-primary border border-primary/20'
                : 'hover:bg-muted border border-transparent'
            )}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Star className={cn(
                  'h-3 w-3 flex-shrink-0',
                  activePresetId === preset.id ? 'text-primary fill-primary' : 'text-muted-foreground'
                )} />
                <span className="font-medium truncate">{preset.name}</span>
              </div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">{preset.description}</p>
            </div>
            {!preset.isDefault && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deletePreset(preset.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 hover:text-destructive transition-opacity"
                aria-label={`Delete preset ${preset.name}`}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
