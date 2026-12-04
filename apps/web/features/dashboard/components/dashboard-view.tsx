'use client';

import { useUser } from '@clerk/nextjs';
import {
  Activity,
  ArrowRight,
  Building2,
  CircleAlert,
  Clock3,
  Dumbbell,
  Flame,
  Layers3,
  Plus,
  UsersRound,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../../../lib/api-client';
import {
  listMembers,
  listMembershipPlans,
  type Member,
  type MembershipPlanOption,
} from '../../members/api/members.api';

interface DashboardService {
  id: string;
  name: string;
  category: string;
  tokenCost: number;
  isActive: boolean;
}

interface DashboardData {
  members: Member[];
  plans: MembershipPlanOption[];
  services: DashboardService[];
}

const CATEGORY_LABELS: Record<string, string> = {
  SAUNA: 'Sauna',
  PERSONAL_TRAINING: 'Personal training',
  POOL: 'Pool',
  GROUP_CLASS: 'Group class',
  SPA: 'Spa',
  OTHER: 'Other services',
};

function formatRelativeTime(value: string) {
  const minutes = Math.round((new Date(value).getTime() - Date.now()) / 60_000);
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, 'hour');
  return formatter.format(Math.round(hours / 24), 'day');
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
    new Date(value),
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Dashboard data could not be loaded.';
}

export function DashboardView() {
  const { user, isLoaded: userLoaded } = useUser();
  const [data, setData] = useState<DashboardData>({
    members: [],
    plans: [],
    services: [],
  });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      listMembers(),
      listMembershipPlans(),
      apiFetch<DashboardService[]>('/services'),
    ]).then((results) => {
      if (!active) return;
      const failures: string[] = [];
      const [membersResult, plansResult, servicesResult] = results;
      const members = membersResult.status === 'fulfilled' ? membersResult.value : [];
      const plans = plansResult.status === 'fulfilled' ? plansResult.value : [];
      const services = servicesResult.status === 'fulfilled' ? servicesResult.value : [];

      if (membersResult.status === 'rejected') {
        failures.push(`Members: ${getErrorMessage(membersResult.reason)}`);
      }
      if (plansResult.status === 'rejected') {
        failures.push(`Membership plans: ${getErrorMessage(plansResult.reason)}`);
      }
      if (servicesResult.status === 'rejected') {
        failures.push(`Services: ${getErrorMessage(servicesResult.reason)}`);
      }

      setData({ members, plans, services });
      setErrors(failures);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const activeMembers = data.members.filter((member) => member.status === 'ACTIVE').length;
  const frozenMembers = data.members.filter((member) => member.status === 'FROZEN').length;
  const activeServices = useMemo(
    () => data.services.filter((service) => service.isActive),
    [data.services],
  );
  const activePlans = useMemo(() => data.plans.filter((plan) => plan.isActive), [data.plans]);
  const memberName = user?.firstName || user?.fullName?.split(' ')[0] || 'there';
  const gymName =
    (typeof user?.publicMetadata?.gymName === 'string' && user.publicMetadata.gymName) ||
    (typeof user?.unsafeMetadata?.gymName === 'string' && user.unsafeMetadata.gymName) ||
    'your gym';

  const checkIns = useMemo(
    () =>
      data.members
        .flatMap((member) =>
          (member.attendance ?? []).map((attendance) => ({
            ...attendance,
            memberName: `${member.user.firstName} ${member.user.lastName}`.trim() || 'Gym member',
            membershipNo: member.membershipNo,
          })),
        )
        .sort(
          (first, second) =>
            new Date(second.checkedInAt).getTime() - new Date(first.checkedInAt).getTime(),
        )
        .slice(0, 5),
    [data.members],
  );

  const serviceCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const service of activeServices) {
      counts.set(service.category, (counts.get(service.category) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((first, second) => second[1] - first[1])
      .slice(0, 5)
      .map(([category, count]) => ({
        label: CATEGORY_LABELS[category] ?? category,
        count,
        share: activeServices.length ? Math.round((count / activeServices.length) * 100) : 0,
      }));
  }, [activeServices]);

  const metrics = [
    {
      label: 'Active members',
      value: activeMembers,
      note: `${data.members.length} members on record`,
      icon: UsersRound,
      tone: 'bg-primary-fixed text-primary',
    },
    {
      label: 'Active services',
      value: activeServices.length,
      note: 'Available to members',
      icon: Flame,
      tone: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'Membership plans',
      value: activePlans.length,
      note: 'Currently active',
      icon: Layers3,
      tone: 'bg-blue-100 text-blue-800',
    },
    {
      label: 'Frozen members',
      value: frozenMembers,
      note: 'Memberships paused',
      icon: Activity,
      tone: 'bg-amber-100 text-amber-800',
    },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-7 lg:px-10">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
            <Building2 className="size-4" aria-hidden="true" />
            {gymName}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-on-surface">
            Good morning, {userLoaded ? memberName : '…'}
          </h1>
          <p className="mt-1.5 text-sm text-on-surface-variant sm:text-base">
            Here’s what’s happening across your gym today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-surface-container-lowest px-5 py-3 text-sm font-semibold text-on-surface transition hover:bg-surface-container-low"
            href="/admin/members"
          >
            View members <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-primary-container px-5 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary"
            href="/admin/memberships"
          >
            <Plus className="size-4" aria-hidden="true" /> Create plan
          </Link>
        </div>
      </header>

      {errors.map((error) => (
        <div
          className="flex items-start gap-2 rounded-2xl border border-error-container bg-error-container/40 px-4 py-3 text-sm text-on-error-container"
          key={error}
          role="alert"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      ))}

      <section
        aria-label="Gym overview metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <article
              className="rounded-[24px] border border-surface-container bg-surface-container-lowest p-4 sm:p-5"
              key={metric.label}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex size-12 items-center justify-center rounded-full ${metric.tone}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-surface-container-low px-3 py-1 text-[11px] font-semibold text-on-surface-variant">
                  {index === 0 ? 'Gym overview' : 'Current'}
                </span>
              </div>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.1em] text-on-surface-variant">
                {metric.label}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-on-surface">
                {loading ? '—' : metric.value.toLocaleString()}
              </p>
              <p className="mt-2 text-sm text-on-surface-variant">{metric.note}</p>
            </article>
          );
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)]">
        <section className="flex min-h-[420px] flex-col rounded-[28px] border border-surface-container bg-surface-container-lowest p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-on-surface">Recent check-ins</h2>
              <p className="mt-1 text-sm text-on-surface-variant">
                Latest attendance recorded for your members
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed px-3 py-1.5 text-xs font-bold text-on-primary-fixed-variant">
              <span className="size-2 rounded-full bg-primary-container" />
              Attendance
            </span>
          </div>

          <div className="mt-5 divide-y divide-surface-container-high">
            {checkIns.map((checkIn) => (
              <article className="flex items-center gap-3 py-4 sm:gap-4" key={checkIn.id}>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-sm font-bold text-on-primary-fixed-variant">
                  {checkIn.memberName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join('')
                    .toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-on-surface">
                    {checkIn.memberName}
                  </p>
                  <p className="mt-0.5 text-xs text-on-surface-variant">{checkIn.membershipNo}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-semibold text-on-surface">
                    {formatTime(checkIn.checkedInAt)}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-on-surface-variant">
                    <Clock3 className="size-3" aria-hidden="true" />
                    {formatRelativeTime(checkIn.checkedInAt)}
                  </p>
                </div>
              </article>
            ))}
            {!loading && checkIns.length === 0 && (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-surface-container-low text-primary">
                  <UsersRound className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-on-surface">No check-ins yet</p>
                <p className="mt-1 max-w-xs text-sm text-on-surface-variant">
                  Member attendance will appear here after a check-in is recorded.
                </p>
              </div>
            )}
            {loading && (
              <p className="py-10 text-center text-sm text-on-surface-variant">
                Loading member activity…
              </p>
            )}
          </div>

          <Link
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-low px-5 py-3 text-sm font-semibold text-on-surface transition hover:bg-surface-container-high"
            href="/admin/members"
          >
            View all members <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        <section className="flex flex-col rounded-[28px] border border-surface-container bg-surface-container-lowest p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-on-surface">Service mix</h2>
              <p className="mt-1 text-sm text-on-surface-variant">Active services by category</p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-full bg-surface-container-low text-primary">
              <Dumbbell className="size-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-7 flex flex-col gap-5">
            {serviceCategories.map((category, index) => (
              <div key={category.label}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-on-surface">{category.label}</span>
                  <span className="shrink-0 font-semibold text-on-surface-variant">
                    {category.count}
                  </span>
                </div>
                <div
                  aria-label={`${category.share}% of active services`}
                  className="h-2.5 overflow-hidden rounded-full bg-surface-container-high"
                  role="img"
                >
                  <div
                    className={`h-full rounded-full ${
                      index % 3 === 0
                        ? 'bg-primary-container'
                        : index % 3 === 1
                          ? 'bg-slate-500'
                          : 'bg-emerald-300'
                    }`}
                    style={{ width: `${category.share}%` }}
                  />
                </div>
              </div>
            ))}
            {!loading && serviceCategories.length === 0 && (
              <p className="rounded-2xl bg-surface-container-low p-4 text-sm text-on-surface-variant">
                No active services yet. Add a service to show your gym’s mix here.
              </p>
            )}
            {loading && (
              <p className="py-8 text-center text-sm text-on-surface-variant">Loading services…</p>
            )}
          </div>

          <Link
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-low px-5 py-3 text-sm font-semibold text-on-surface transition hover:bg-surface-container-high"
            href="/admin/services"
          >
            Manage services <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>

      <section aria-label="Gym setup shortcuts" className="grid gap-4 md:grid-cols-2">
        <Link
          className="group flex items-center justify-between gap-4 rounded-[24px] border border-surface-container bg-surface-container-lowest p-5 transition-colors hover:border-outline-variant sm:p-6"
          href="/admin/memberships"
        >
          <span>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Memberships
            </span>
            <span className="mt-2 block text-lg font-bold text-on-surface">
              Set up member plans
            </span>
            <span className="mt-1 block text-sm text-on-surface-variant">
              {activePlans.length} active plan{activePlans.length === 1 ? '' : 's'}
            </span>
          </span>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary transition group-hover:bg-primary group-hover:text-on-primary">
            <Plus className="size-5" aria-hidden="true" />
          </span>
        </Link>
        <article className="flex items-center justify-between gap-4 rounded-[24px] border border-surface-container bg-surface-container-lowest p-5 sm:p-6">
          <span>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Coming next
            </span>
            <span className="mt-2 block text-lg font-bold text-on-surface">Front desk tools</span>
            <span className="mt-1 block text-sm text-on-surface-variant">
              Staff check-in and token redemption are not available yet.
            </span>
          </span>
          <span className="flex shrink-0 items-center rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-on-surface-variant">
            Planned
          </span>
        </article>
      </section>
    </main>
  );
}
