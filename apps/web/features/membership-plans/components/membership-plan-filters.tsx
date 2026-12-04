// apps/web/features/membership-plans/components/membership-plan-filters.tsx
'use client';

import { ArrowUpDown, Calendar, Search } from 'lucide-react';

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: 'all' | 'active' | 'inactive';
  onStatusFilterChange: (v: 'all' | 'active' | 'inactive') => void;
  counts: { all: number; active: number; inactive: number };
}

export function MembershipPlanFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  counts,
}: Props) {
  const tabs: { key: typeof statusFilter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'inactive', label: 'Inactive', count: counts.inactive },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search plans</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            placeholder="Search plans..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-full border border-transparent bg-surface-container-lowest py-3 pl-11 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant outline-none transition focus:border-primary/30 focus:ring-2 focus:ring-primary/10"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-primary" />
            <select
              defaultValue="all"
              aria-label="Filter by billing cycle"
              className="appearance-none rounded-full border border-transparent bg-surface-container-lowest py-3 pl-10 pr-9 text-sm font-medium text-on-surface outline-none transition focus:border-primary/30"
            >
              <option value="all">All Billing Cycles</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="half_yearly">Half-Yearly</option>
              <option value="annual">Annual</option>
            </select>
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-on-surface-variant">
              ▾
            </span>
          </div>

          <div className="relative">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-primary" />
            <select
              defaultValue="subscribers_desc"
              aria-label="Sort membership plans"
              className="appearance-none rounded-full border border-transparent bg-surface-container-lowest py-3 pl-10 pr-9 text-sm font-medium text-on-surface outline-none transition focus:border-primary/30"
            >
              <option value="subscribers_desc">Sort by: Subscribers (High to Low)</option>
              <option value="price_asc">Sort by: Price (Low to High)</option>
              <option value="price_desc">Sort by: Price (High to Low)</option>
              <option value="name_asc">Sort by: Name (A to Z)</option>
            </select>
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-on-surface-variant">
              ▾
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm font-semibold">
        {tabs.map((tab) => {
          const isActive = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onStatusFilterChange(tab.key)}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                isActive
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>
    </div>
  );
}
