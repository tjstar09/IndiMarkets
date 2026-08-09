import { useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useScreenerStore } from '@/store/useScreenerStore';
import { SCREENER_COLUMNS } from '@/types/screener';
import type { ScreenerResult } from '@/types/stock';

function CellValue({ value, column, row }: { value: unknown; column: typeof SCREENER_COLUMNS[0]; row: ScreenerResult }) {
  if (value === null || value === undefined) return <span className="text-muted-foreground">-</span>;
  if (column.format) {
    return <span>{column.format(value, row)}</span>;
  }
  return <span>{String(value)}</span>;
}

export function ScreenerResultsTable({ className }: { className?: string }) {
  const {
    results,
    selectedIds,
    sortBy,
    sortOrder,
    columnVisibility,
    columnOrder,
    toggleSelect,
    selectAll,
    deselectAll,
    setSort,
  } = useScreenerStore();

  const sortedResults = useMemo(() => {
    if (!sortBy) return results;
    return [...results].sort((a, b) => {
      const aVal = (a as unknown as Record<string, unknown>)[sortBy];
      const bVal = (b as unknown as Record<string, unknown>)[sortBy];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [results, sortBy, sortOrder]);

  const visibleColumns = columnOrder.filter((key) => columnVisibility[key]);
  const allSelected = sortedResults.length > 0 && selectedIds.length === sortedResults.length;

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="px-2 py-2 text-left">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() => (allSelected ? deselectAll() : selectAll())}
                className="rounded border-border"
              />
            </th>
            {visibleColumns.map((key) => {
              const col = SCREENER_COLUMNS.find((c) => c.key === key);
              if (!col) return null;
              return (
                <th
                  key={key}
                  className={cn(
                    'px-2 py-2 font-medium text-xs text-muted-foreground whitespace-nowrap cursor-pointer hover:text-foreground transition-colors',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center'
                  )}
                  style={{ minWidth: col.minWidth, maxWidth: col.maxWidth }}
                  onClick={() => col.sortable && setSort(key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      sortBy === key ? (
                        sortOrder === 'desc' ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-40" />
                      )
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedResults.map((row) => (
            <tr
              key={row.symbol}
              className={cn(
                'border-b border-border/50 hover:bg-muted/30 transition-colors',
                selectedIds.includes(row.symbol) && 'bg-primary/5'
              )}
            >
              <td className="px-2 py-2">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(row.symbol)}
                  onChange={() => toggleSelect(row.symbol)}
                  className="rounded border-border"
                />
              </td>
              {visibleColumns.map((key) => {
                const col = SCREENER_COLUMNS.find((c) => c.key === key);
                if (!col) return null;
                    const value = (row as unknown as Record<string, unknown>)[key];
                return (
                  <td
                    key={key}
                    className={cn(
                      'px-2 py-2 text-xs whitespace-nowrap',
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center',
                      key === 'symbol' && 'font-medium text-primary'
                    )}
                  >
                    {key === 'symbol' ? (
                      <a
                        href={`/stock/${row.symbol}`}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        {row.symbol}
                        <ExternalLink className="h-3 w-3 opacity-50" />
                      </a>
                    ) : (
                      <CellValue value={value} column={col} row={row} />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
