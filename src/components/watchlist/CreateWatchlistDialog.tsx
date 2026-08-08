/**
 * CreateWatchlistDialog - Dialog for creating new watchlists
 * Supports creating from scratch or from templates
 */

import { useState } from 'react';
import { X, Briefcase, Zap, TrendingUp, Layout, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { DEFAULT_WATCHLIST_TEMPLATES } from '@/types/watchlist';

interface CreateWatchlistDialogProps {
  open: boolean;
  onClose: () => void;
}

const WATCHLIST_COLORS = [
  '#007AFF',
  '#FF3D00',
  '#00C853',
  '#FFD600',
  '#AA00FF',
  '#FF6D00',
  '#00BFA5',
  '#D50000',
];

const TEMPLATE_ICONS: Record<string, typeof Briefcase> = {
  index: TrendingUp,
  sector: Briefcase,
  strategy: Zap,
  custom: Layout,
};

export function CreateWatchlistDialog({ open, onClose }: CreateWatchlistDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState(WATCHLIST_COLORS[0]);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [mode, setMode] = useState<'template' | 'custom'>('custom');

  const { createWatchlist, createFromTemplate } = useWatchlistStore();

  const handleCreate = () => {
    if (!name.trim()) return;

    if (mode === 'template' && selectedTemplate) {
      createFromTemplate(selectedTemplate, name.trim());
    } else {
      const id = createWatchlist(name.trim(), description.trim() || undefined);
      // Update color if needed
      if (selectedColor !== WATCHLIST_COLORS[0]) {
        const { updateWatchlist } = useWatchlistStore.getState();
        updateWatchlist(id, { color: selectedColor });
      }
    }

    // Reset and close
    setName('');
    setDescription('');
    setSelectedColor(WATCHLIST_COLORS[0]);
    setSelectedTemplate(null);
    setMode('custom');
    onClose();
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = DEFAULT_WATCHLIST_TEMPLATES.find((t) => t.id === templateId);
    if (template && !name) {
      setName(template.name);
      setDescription(template.description);
    }
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create Watchlist"
        className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-6 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">Create Watchlist</h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMode('custom')}
            aria-pressed={mode === 'custom'}
            className={cn(
              'flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
              mode === 'custom'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:bg-accent'
            )}
          >
            Custom Watchlist
          </button>
          <button
            onClick={() => setMode('template')}
            aria-pressed={mode === 'template'}
            className={cn(
              'flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
              mode === 'template'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:bg-accent'
            )}
          >
            From Template
          </button>
        </div>

        {/* Template Selection */}
        {mode === 'template' && (
          <div className="mb-6 space-y-2">
            <label className="text-sm font-medium text-foreground">Choose Template</label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {DEFAULT_WATCHLIST_TEMPLATES.map((template) => {
                const Icon = TEMPLATE_ICONS[template.category] || Layout;
                return (
                  <button
                    key={template.id}
                    onClick={() => handleTemplateSelect(template.id)}
                    aria-pressed={selectedTemplate === template.id}
                    className={cn(
                      'flex items-center gap-3 rounded-lg border p-3 text-left transition-colors',
                      selectedTemplate === template.id
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:bg-accent'
                    )}
                  >
                    <div className="rounded-lg bg-muted p-2">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{template.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {template.items.length} stocks
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Name */}
        <div className="mb-4">
          <label htmlFor="watchlist-name" className="text-sm font-medium text-foreground">Name</label>
          <input
            id="watchlist-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., My Portfolio, Day Trading"
            name="watchlistName"
            autoComplete="off"
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Description */}
        <div className="mb-4">
          <label htmlFor="watchlist-description" className="text-sm font-medium text-foreground">Description (optional)</label>
          <input
            id="watchlist-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this watchlist"
            name="watchlistDescription"
            autoComplete="off"
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Color Picker */}
        <div className="mb-6">
          <label className="text-sm font-medium text-foreground">Color</label>
          <div className="flex gap-2 mt-1.5" role="radiogroup" aria-label="Watchlist color">
            {WATCHLIST_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                role="radio"
                aria-checked={selectedColor === color}
                aria-label={`Select color ${color}`}
                className={cn(
                  'h-8 w-8 rounded-full transition-transform',
                  selectedColor === color && 'ring-2 ring-offset-2 ring-foreground scale-110'
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-accent"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Create Watchlist
          </button>
        </div>
      </div>
    </>
  );
}
