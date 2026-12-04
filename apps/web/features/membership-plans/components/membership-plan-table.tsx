// apps/web/features/membership-plans/components/membership-plan-table.tsx
'use client';

import { Calendar, ChevronLeft, ChevronRight, Pencil, Tag, Trash2 } from 'lucide-react';
import { useDeleteMembershipPlan } from '../hooks/use-membership-plans';
import { formatBillingCycle, formatFCFA } from '../lib/format';
import type { MembershipPlan } from '../types';

export function MembershipPlanTable({
  plans,
  isLoading,
  onEdit,
}: {
  plans: MembershipPlan[];
  isLoading: boolean;
  onEdit: (plan: MembershipPlan) => void;
}) {
  const deletePlan = useDeleteMembershipPlan();

  if (isLoading) {
    return (
      <div className="h-64 w-full animate-pulse rounded-[28px] border border-surface-container bg-surface-container-lowest" />
    );
  }

  return (
    <div id="plan-catalog" className="space-y-3">
      <div className="overflow-x-auto rounded-[28px] border border-surface-container bg-surface-container-lowest">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-surface-container bg-surface-container-low text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
            <tr>
              <th className="px-5 py-4">Plan</th>
              <th className="px-5 py-4">Tier</th>
              <th className="px-5 py-4">Price</th>
              <th className="px-5 py-4">Tokens</th>
              <th className="px-5 py-4">Duration</th>
              <th className="px-5 py-4">Billing Cycle</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {plans.map((plan) => (
              <tr key={plan.id} className="transition-colors hover:bg-surface-container-low/60">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-fixed/50 text-primary">
                      <Calendar className="size-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-on-surface">{plan.name}</p>
                      {plan.description && (
                        <p className="max-w-xs truncate text-xs text-on-surface-variant">
                          {plan.description}
                        </p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-primary-fixed/50 px-2.5 py-1 text-[11px] font-bold uppercase text-on-primary-fixed-variant">
                    {plan.tier ?? 'Unassigned'}
                  </span>
                  {plan.monthlyPurchaseLimit && (
                    <p className="mt-1 text-[11px] text-on-surface-variant">
                      Up to {plan.monthlyPurchaseLimit}/month
                    </p>
                  )}
                </td>
                <td className="px-5 py-4 font-semibold text-on-surface">
                  {formatFCFA(plan.priceCents)}
                </td>
                <td className="px-5 py-4 font-semibold text-on-surface">
                  {(plan.monthlyTokenAllowance ?? 0).toLocaleString()}
                  <span className="ml-1 text-xs font-normal text-on-surface-variant">/ cycle</span>
                </td>
                <td className="px-5 py-4 font-medium text-on-surface-variant">
                  {plan.durationValue}{' '}
                  {plan.durationUnit === 'MONTH'
                    ? plan.durationValue > 1
                      ? 'Months'
                      : 'Month'
                    : plan.durationUnit.toLowerCase() + (plan.durationValue > 1 ? 's' : '')}
                </td>
                <td className="px-5 py-4 font-medium text-on-surface-variant">
                  {formatBillingCycle(plan.billingCycle)}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      plan.isActive ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        plan.isActive ? 'bg-primary' : 'bg-on-surface-variant'
                      }`}
                    />
                    {plan.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(plan)}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deletePlan.isPending}
                      onClick={() => {
                        const confirmed = window.confirm(
                          `Delete "${plan.name}"? It will be removed from available plans, but existing member records will retain their plan history.`,
                        );
                        if (confirmed) deletePlan.mutate(plan.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-on-error-container transition-colors hover:bg-error-container disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!plans.length && (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center">
                  <div className="flex min-h-32 flex-col items-center justify-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-primary-fixed/40 text-primary">
                      <Tag className="size-5" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-medium text-on-surface-variant">
                      No membership plans found.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {plans.length > 0 && (
        <div className="flex items-center justify-between text-xs text-on-surface-variant">
          <span>
            Showing 1 to {plans.length} of {plans.length} membership plans
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled
              className="inline-flex items-center gap-1 rounded-full border border-surface-container bg-surface-container-lowest px-3 py-1.5 text-xs font-medium text-on-surface-variant disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Previous
            </button>
            <button
              type="button"
              className="flex size-7 items-center justify-center rounded-full bg-primary-container text-xs font-bold text-on-primary-container"
            >
              1
            </button>
            <button
              type="button"
              disabled
              className="inline-flex items-center gap-1 rounded-full border border-surface-container bg-surface-container-lowest px-3 py-1.5 text-xs font-medium text-on-surface-variant disabled:opacity-50"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
