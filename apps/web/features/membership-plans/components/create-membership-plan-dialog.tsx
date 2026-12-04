// apps/web/features/membership-plans/components/create-membership-plan-dialog.tsx
'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Check,
  ClipboardCheck,
  Coins,
  Maximize2,
  Plus,
  ShowerHead,
  Star,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useId } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCreateMembershipPlan, useUpdateMembershipPlan } from '../hooks/use-membership-plans';
import { type MembershipPlanFormValues, membershipPlanFormSchema } from '../lib/schema';
import type { MembershipPlan } from '../types';

const AVAILABLE_PERKS = [
  { label: 'Full Gym Floor Access', icon: Maximize2 },
  { label: 'Locker Room & Showers', icon: ShowerHead },
  { label: 'Free Fitness Assessment', icon: ClipboardCheck },
  { label: 'Group Class Access', icon: Users },
  { label: 'Guest Pass (1 per month)', icon: Ticket },
  { label: 'Priority Booking', icon: Star },
];
export function CreateMembershipPlanDialog({
  open,
  onOpenChange,
  plan,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: MembershipPlan | null;
}) {
  const createPlan = useCreateMembershipPlan();
  const updatePlan = useUpdateMembershipPlan();
  const id = useId();
  const fieldId = (field: string) => `${id}-${field}`;
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<z.input<typeof membershipPlanFormSchema>, unknown, MembershipPlanFormValues>({
    resolver: zodResolver(membershipPlanFormSchema),
    defaultValues: {
      name: '',
      description: '',
      tier: 'BRONZE',
      monthlyTokenAllowance: 40,
      price: 0,
      durationValue: 1,
      durationUnit: 'MONTH',
      billingCycle: 'MONTHLY',
      perks: [],
    },
  });

  const perks = watch('perks') ?? [];
  const tier = watch('tier');
  const monthlyPurchaseLimit = { BRONZE: 4, SILVER: 2, GOLD: 1 }[tier];

  useEffect(() => {
    if (!open) return;
    reset(
      plan
        ? {
            name: plan.name,
            description: plan.description ?? '',
            tier: plan.tier ?? 'BRONZE',
            monthlyTokenAllowance: plan.monthlyTokenAllowance ?? 0,
            price: plan.priceCents,
            durationValue: plan.durationValue,
            durationUnit: plan.durationUnit,
            billingCycle: plan.billingCycle,
            perks: plan.perks ?? [],
          }
        : {
            name: '',
            description: '',
            tier: 'BRONZE',
            monthlyTokenAllowance: 40,
            price: 0,
            durationValue: 1,
            durationUnit: 'MONTH',
            billingCycle: 'MONTHLY',
            perks: [],
          },
    );
  }, [open, plan, reset]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onOpenChange(false);
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);
  if (!open) return null;
  function togglePerk(perk: string) {
    setValue('perks', perks.includes(perk) ? perks.filter((p) => p !== perk) : [...perks, perk]);
  }
  function onSubmit(values: MembershipPlanFormValues) {
    const onSuccess = () => {
      reset();
      onOpenChange(false);
    };
    if (plan) {
      updatePlan.mutate({ id: plan.id, data: values }, { onSuccess });
    } else {
      createPlan.mutate(values, { onSuccess });
    }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-100 p-6 pb-4">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-emerald-600 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              {plan ? 'PLAN CONFIGURATION' : 'CATALOG CONFIGURATION'}
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-gray-900">
              {plan ? 'Edit Membership Plan' : 'Create Membership Plan'}
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              {plan
                ? 'Update this plan’s price, included tokens, or membership details.'
                : 'Add a membership package with included tokens to your gym’s catalog.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6 min-w-0">
          {/* Plan Name */}
          <div className="min-w-0">
            <label htmlFor={fieldId('name')} className="mb-1 block text-xs font-bold text-gray-900">
              Plan Name *
            </label>
            <input
              id={fieldId('name')}
              {...register('name')}
              placeholder="Monthly Membership"
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-emerald-600 focus:bg-white focus:ring-1 focus:ring-emerald-600 transition-colors min-w-0"
            />
            <p className="mt-1 text-[11px] text-gray-500 leading-tight">
              The customer-facing title displayed on registration and receipts.
            </p>
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>
          {/* Description */}
          <div className="min-w-0">
            <label
              htmlFor={fieldId('description')}
              className="mb-1 block text-xs font-bold text-gray-900"
            >
              Description
            </label>
            <textarea
              id={fieldId('description')}
              {...register('description')}
              rows={3}
              placeholder="Access to the gym including locker rooms, cardio zone, and complimentary orientation."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-emerald-600 focus:bg-white focus:ring-1 focus:ring-emerald-600 transition-colors min-w-0"
            />
            <p className="mt-1 text-[11px] text-gray-500 leading-tight">
              Short summary outlining key equipment access and member expectations.
            </p>
          </div>
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor={fieldId('tier')}
                className="mb-1 block text-xs font-bold text-gray-900"
              >
                Plan tier *
              </label>
              <select
                id={fieldId('tier')}
                {...register('tier')}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm font-medium text-gray-900 outline-none transition-colors focus:border-emerald-600 focus:bg-white"
              >
                <option value="BRONZE">Bronze</option>
                <option value="SILVER">Silver</option>
                <option value="GOLD">Gold</option>
              </select>
              <p className="mt-1 text-[11px] text-gray-500">
                Members can purchase this tier up to {monthlyPurchaseLimit} time
                {monthlyPurchaseLimit === 1 ? '' : 's'} per month.
              </p>
            </div>
            <div className="min-w-0">
              <label
                htmlFor={fieldId('monthlyTokenAllowance')}
                className="mb-1 block text-xs font-bold text-gray-900"
              >
                Tokens included per billing cycle *
              </label>
              <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-1 focus-within:ring-emerald-600">
                <Coins className="ml-3.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <input
                  id={fieldId('monthlyTokenAllowance')}
                  type="number"
                  min={0}
                  step={1}
                  {...register('monthlyTokenAllowance', { valueAsNumber: true })}
                  className="w-full min-w-0 bg-transparent px-2.5 py-2.5 text-sm font-medium text-gray-900 outline-none"
                />
                <span className="mr-3 text-xs font-semibold text-gray-500">tokens</span>
              </div>
              <p className="mt-1 text-[11px] text-gray-500">
                Token allowance included for each plan billing cycle.
              </p>
              {errors.monthlyTokenAllowance && (
                <p className="mt-1 text-xs text-red-600">{errors.monthlyTokenAllowance.message}</p>
              )}
            </div>
          </div>
          {/* Price */}
          <div className="min-w-0">
            <label
              htmlFor={fieldId('price')}
              className="mb-1 block text-xs font-bold text-gray-900"
            >
              Price (FCFA) *
            </label>
            <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-1 focus-within:ring-emerald-600 transition-colors min-w-0">
              <span className="pl-3.5 text-xs sm:text-sm font-semibold text-gray-500">F</span>
              <input
                id={fieldId('price')}
                type="number"
                min={0}
                placeholder="15,000"
                {...register('price', { valueAsNumber: true })}
                className="w-full bg-transparent px-2.5 py-2.5 text-xs sm:text-sm font-medium text-gray-900 outline-none min-w-0"
              />
              <span className="mr-3 text-[10px] font-bold text-gray-400 tracking-wider">XAF</span>
            </div>
            <p className="mt-1 text-[11px] text-gray-500 leading-tight">
              Standard price charged per renewal cycle in Central African Francs.
            </p>
            {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>}
          </div>
          {/* Duration & Duration Unit */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 min-w-0">
            <div className="min-w-0">
              <label
                htmlFor={fieldId('durationValue')}
                className="mb-1 block text-xs font-bold text-gray-900"
              >
                Duration *
              </label>
              <input
                id={fieldId('durationValue')}
                type="number"
                min={1}
                {...register('durationValue', { valueAsNumber: true })}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 outline-none focus:border-emerald-600 focus:bg-white focus:ring-1 focus:ring-emerald-600 transition-colors min-w-0"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor={fieldId('durationUnit')}
                className="mb-1 block text-xs font-bold text-gray-900"
              >
                Duration Unit *
              </label>
              <div className="relative">
                <select
                  id={fieldId('durationUnit')}
                  {...register('durationUnit')}
                  className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 pr-8 text-xs sm:text-sm font-medium text-gray-900 outline-none focus:border-emerald-600 focus:bg-white transition-colors min-w-0"
                >
                  <option value="DAY">Day(s)</option>
                  <option value="MONTH">Month(s)</option>
                  <option value="YEAR">Year(s)</option>
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">
                  ▼
                </span>
              </div>
            </div>
          </div>
          {/* Billing Cycle */}
          <div className="min-w-0">
            <label
              htmlFor={fieldId('billingCycle')}
              className="mb-1 block text-xs font-bold text-gray-900"
            >
              Billing Cycle *
            </label>
            <div className="relative">
              <select
                id={fieldId('billingCycle')}
                {...register('billingCycle')}
                className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 pr-8 text-xs sm:text-sm font-medium text-gray-900 outline-none focus:border-emerald-600 focus:bg-white transition-colors min-w-0"
              >
                <option value="MONTHLY">Monthly (Auto-invoice each month)</option>
                <option value="QUARTERLY">Quarterly (Auto-invoice every 3 months)</option>
                <option value="HALF_YEARLY">Half-Yearly (Auto-invoice every 6 months)</option>
                <option value="ANNUAL">Annual (Auto-invoice yearly)</option>
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">
                ▼
              </span>
            </div>
            <p className="mt-1 text-[11px] text-gray-500 leading-tight">
              Defines automated batch billing generation cadence via POS &amp; Mobile Money.
            </p>
          </div>
          {/* Entitlements / Perks */}
          {/* Entitlements / Perks */}
          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-900">
                Included Entitlements / Access Perks
              </span>
              <span className="text-xs font-medium text-gray-500">
                {perks.length} of {AVAILABLE_PERKS.length} selected
              </span>
            </div>
            <div className="space-y-2 rounded-xl border border-gray-200 p-3 min-w-0">
              {AVAILABLE_PERKS.map(({ label, icon: Icon }) => {
                const checked = perks.includes(label);
                return (
                  <label
                    key={label}
                    className="flex w-full cursor-pointer items-center justify-between py-1 text-xs sm:text-sm text-gray-700 hover:text-gray-900 select-none min-w-0"
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => togglePerk(label)}
                    />
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          checked
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-gray-300 bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span className="truncate font-medium">{label}</span>
                    </span>
                    <Icon className="h-4 w-4 shrink-0 text-gray-400 ml-2" />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-gray-700 shadow-2xs hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createPlan.isPending || updatePlan.isPending}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-2xs hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              <Plus className="h-4 w-4" />
              {createPlan.isPending || updatePlan.isPending
                ? plan
                  ? 'Saving...'
                  : 'Creating...'
                : plan
                  ? 'Save Changes'
                  : 'Create Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
