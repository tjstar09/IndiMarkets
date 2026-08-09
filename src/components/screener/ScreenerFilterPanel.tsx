import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useScreenerStore } from '@/store/useScreenerStore';
import type { ScreenerFilterGroup } from '@/types/screener';

function FilterInput({ fieldKey, label, type, min, max, step, options, value, onChange }: {
  fieldKey: string;
  label: string;
  type: string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string | number; label: string }[];
  value: unknown;
  onChange: (key: string, value: unknown) => void;
}) {
  if (type === 'multiselect' && options) {
    const selected = Array.isArray(value) ? value as (string | number)[] : [];
    const toggle = (opt: string | number) => {
      const next = selected.includes(opt)
        ? selected.filter((v) => v !== opt)
        : [...selected, opt];
      onChange(fieldKey, next.length > 0 ? next : undefined);
    };
    return (
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
        <div className="flex flex-wrap gap-1">
          {options.map((opt) => (
            <button
              key={String(opt.value)}
              onClick={() => toggle(opt.value)}
              className={cn(
                'px-2 py-1 text-xs rounded border transition-colors',
                selected.includes(opt.value)
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border text-muted-foreground hover:text-foreground'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'select' && options) {
    return (
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
        <select
          value={(value as string) || ''}
          onChange={(e) => onChange(fieldKey, e.target.value || undefined)}
          className="w-full px-2 py-1.5 text-sm rounded border border-border bg-background text-foreground"
        >
          <option value="">Any</option>
          {options.map((opt) => (
            <option key={String(opt.value)} value={String(opt.value)}>{opt.label}</option>
          ))}
        </select>
      </div>
    );
  }

  if (type === 'boolean') {
    return (
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
        <div className="flex gap-1">
          <button
            onClick={() => onChange(fieldKey, value === true ? undefined : true)}
            className={cn(
              'flex-1 px-2 py-1.5 text-xs rounded border transition-colors',
              value === true
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border text-muted-foreground hover:text-foreground'
            )}
          >
            Yes
          </button>
          <button
            onClick={() => onChange(fieldKey, value === false ? undefined : false)}
            className={cn(
              'flex-1 px-2 py-1.5 text-xs rounded border transition-colors',
              value === false
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border text-muted-foreground hover:text-foreground'
            )}
          >
            No
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
      <input
        type="number"
        value={(value as number) ?? ''}
        onChange={(e) => onChange(fieldKey, e.target.value ? Number(e.target.value) : undefined)}
        min={min}
        max={max}
        step={step}
        placeholder="Any"
        className="w-full px-2 py-1.5 text-sm rounded border border-border bg-background text-foreground placeholder:text-muted-foreground/50"
      />
    </div>
  );
}

function FilterGroup({ group, onFilterChange }: {
  group: ScreenerFilterGroup;
  onFilterChange: (key: string, value: unknown) => void;
}) {
  const filterGroups = useScreenerStore((s) => s.filterGroups);
  const filters = useScreenerStore((s) => s.filters);

  const toggleGroup = () => {
    const idx = filterGroups.findIndex((g) => g.id === group.id);
    const newGroups = [...filterGroups];
    newGroups[idx] = { ...newGroups[idx], isExpanded: !newGroups[idx].isExpanded };
    useScreenerStore.setState({ filterGroups: newGroups });
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => toggleGroup()}
        className="w-full flex items-center justify-between px-3 py-2 bg-muted/30 hover:bg-muted/50 transition-colors text-sm font-medium"
      >
        <span>{group.name}</span>
        {group.isExpanded ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {group.isExpanded && (
        <div className="p-3 grid grid-cols-2 gap-3">
          {group.filters.map((field) => (
            <FilterInput
              key={field.key}
              fieldKey={field.key}
              label={field.label}
              type={field.type}
              min={field.min}
              max={field.max}
              step={field.step}
              options={field.options}
              value={(filters as Record<string, unknown>)[field.key]}
              onChange={onFilterChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function ScreenerFilterPanel({ className }: { className?: string }) {
  const { filterGroups, isFilterPanelOpen, setFilter, resetFilters } = useScreenerStore();

  if (!isFilterPanelOpen) return null;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Filters</h3>
        <button
          onClick={resetFilters}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Reset all
        </button>
      </div>
      <div className="space-y-2 max-h-[calc(100vh-20rem)] overflow-y-auto pr-1">
        {filterGroups.map((group) => (
          <FilterGroup key={group.id} group={group} onFilterChange={setFilter} />
        ))}
      </div>
    </div>
  );
}
