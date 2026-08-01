import { cn } from '@/utils/cn';
import type { NewsCategory } from '@/types/news';

interface NewsCategoryTabsProps {
  categories: NewsCategory[];
  selected: string | null;
  onSelect: (category: string | null) => void;
  className?: string;
}

const categoryLabels: Record<string, string> = {
  markets: 'Markets',
  earnings: 'Earnings',
  mergers: 'M&A',
  ipo: 'IPO',
  economy: 'Economy',
  policy: 'Policy',
  global: 'Global',
  sectoral: 'Sectoral',
  technical: 'Technical',
  fundamental: 'Fundamental',
  commodity: 'Commodity',
  currency: 'Currency',
};

export function NewsCategoryTabs({ categories, selected, onSelect, className }: NewsCategoryTabsProps) {
  return (
    <div className={cn('flex items-center gap-1 overflow-x-auto no-scrollbar', className)}>
      <button
        onClick={() => onSelect(null)}
        className={cn(
          'flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
          selected === null
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
        )}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={cn(
            'flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
            selected === cat
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          )}
        >
          {categoryLabels[cat] || cat}
        </button>
      ))}
    </div>
  );
}
