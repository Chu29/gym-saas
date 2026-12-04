// apps/web/features/membership-plans/components/membership-plan-stats.tsx
import { Award, RotateCw, TrendingUp, Users } from 'lucide-react';
import { formatFCFA } from '../lib/format';
import type { MembershipPlan } from '../types';

export function MembershipPlanStats({ plans }: { plans: MembershipPlan[] }) {
  const active = plans.filter((p) => p.isActive);
  const topTier = [...active].sort((a, b) => b.priceCents - a.priceCents)[0];
  const averagePrice = active.length
    ? Math.round(active.reduce((sum, plan) => sum + plan.priceCents, 0) / active.length)
    : null;
  const billingCycleCount = new Set(active.map((plan) => plan.billingCycle)).size;

  const stats = [
    {
      label: 'ACTIVE PLANS',
      value: active.length.toLocaleString(),
      icon: Users,
      note: `${plans.length} plan${plans.length === 1 ? '' : 's'} in catalog`,
      tone: 'bg-primary-fixed text-primary',
    },
    {
      label: 'AVERAGE PLAN PRICE',
      value: averagePrice === null ? '—' : formatFCFA(averagePrice),
      icon: TrendingUp,
      note: active.length ? `Across ${active.length} active plans` : 'No active plans',
      tone: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'HIGHEST-PRICED PLAN',
      value: topTier?.name ?? '—',
      icon: Award,
      note: topTier ? `${formatFCFA(topTier.priceCents)} per plan` : 'No active plans',
      tone: 'bg-blue-100 text-blue-800',
    },
    {
      label: 'BILLING CYCLES',
      value: billingCycleCount.toLocaleString(),
      icon: RotateCw,
      note: 'Available across active plans',
      tone: 'bg-amber-100 text-amber-800',
    },
  ];

  return (
    <section aria-label="Membership plan overview" className="grid gap-2.5">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <article
            className={`flex min-h-[76px] items-center gap-3 rounded-full border border-outline-variant/30 px-4 py-3 sm:gap-4 sm:px-6 ${
              index === 0 ? 'bg-primary-fixed/25' : 'bg-surface-container-lowest'
            }`}
            key={stat.label}
          >
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-full sm:size-11 ${stat.tone}`}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                {stat.label}
              </p>
              <p className="truncate text-lg font-bold leading-tight text-on-surface sm:text-xl">
                {stat.value}
              </p>
            </div>
            <p className="ml-auto hidden shrink-0 text-right text-xs text-on-surface-variant sm:block">
              {stat.note}
            </p>
            <p className="ml-auto max-w-28 text-right text-[11px] leading-tight text-on-surface-variant sm:hidden">
              {stat.note}
            </p>
          </article>
        );
      })}
    </section>
  );
}
