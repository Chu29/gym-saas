// apps/web/features/membership-plans/components/membership-plans-view.tsx
'use client';

import { ArrowRight, Download, Plus, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useMembershipPlans } from '../hooks/use-membership-plans';
import type { MembershipPlan } from '../types';
import { CreateMembershipPlanDialog } from './create-membership-plan-dialog';
import { MembershipPlanFilters } from './membership-plan-filters';
import { MembershipPlanStats } from './membership-plan-stats';
import { MembershipPlanTable } from './membership-plan-table';

export function MembershipPlansView() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const { data: plans = [], isLoading, error } = useMembershipPlans();

  const filtered = plans.filter((p: MembershipPlan) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && p.isActive) ||
      (statusFilter === 'inactive' && !p.isActive);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-7 lg:px-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight text-on-surface">Membership Plans</h1>
            <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed-variant">
              Catalog v2.4
            </span>
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">
            Manage the membership packages available at your gym facility.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-lowest px-5 py-2.5 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low"
          >
            <Download className="size-4" aria-hidden="true" />
            Export Catalog
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingPlan(null);
              setCreateOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-container px-5 py-2.5 text-sm font-semibold text-on-primary-container transition-colors hover:bg-primary"
          >
            <Plus className="size-4" aria-hidden="true" />
            Create Plan
          </button>
        </div>
      </header>

      {error && (
        <div className="rounded-2xl border border-error-container bg-error-container/40 p-4 text-sm text-on-error-container">
          Couldn't load membership plans. unable to fetch data from the server. Please try again
          later.
        </div>
      )}

      <MembershipPlanStats plans={plans} />

      <MembershipPlanFilters
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        counts={{
          all: plans.length,
          active: plans.filter((p: MembershipPlan) => p.isActive).length,
          inactive: plans.filter((p: MembershipPlan) => !p.isActive).length,
        }}
      />

      <MembershipPlanTable
        plans={filtered}
        isLoading={isLoading}
        onEdit={(plan) => {
          setEditingPlan(plan);
          setCreateOpen(true);
        }}
      />

      <aside className="flex flex-col gap-4 rounded-[28px] bg-surface-container-low px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3 text-sm text-on-surface-variant">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest text-primary">
            <RefreshCw className="size-4" aria-hidden="true" />
          </span>
          <p>
            <span className="font-semibold text-on-surface">Membership plan catalog</span> — Manage
            your gym&apos;s packages and pricing in one place.
          </p>
        </div>
        <a
          href="#plan-catalog"
          className="inline-flex shrink-0 items-center gap-1 self-start text-sm font-semibold text-primary transition-colors hover:text-primary-hover sm:self-center"
        >
          Browse plans <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </aside>

      <CreateMembershipPlanDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) setEditingPlan(null);
        }}
        plan={editingPlan}
      />
    </div>
  );
}
