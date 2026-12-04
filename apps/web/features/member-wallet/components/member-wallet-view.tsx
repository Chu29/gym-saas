'use client';

import {
  ArrowDownLeft,
  CalendarDays,
  Check,
  CircleAlert,
  Clock3,
  Coins,
  Dumbbell,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  WalletCards,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getPurchasablePlans,
  getWalletSummary,
  type MembershipPurchaseResult,
  type MembershipTier,
  type PurchasablePlan,
  purchaseMembershipPlan,
  type WalletLedgerEntry,
  type WalletSummary,
} from '../api/wallet.api';

const TIER_STYLES: Record<MembershipTier, { badge: string; accent: string }> = {
  BRONZE: {
    badge: 'bg-amber-100 text-amber-800',
    accent: 'border-amber-200',
  },
  SILVER: {
    badge: 'bg-slate-100 text-slate-700',
    accent: 'border-slate-200',
  },
  GOLD: {
    badge: 'bg-yellow-100 text-yellow-800',
    accent: 'border-yellow-200',
  },
};

const TIER_LIMITS: Record<MembershipTier, number> = {
  BRONZE: 4,
  SILVER: 2,
  GOLD: 1,
};

function formatPrice(amount: number) {
  return `F${amount.toLocaleString('en-US')}`;
}

function formatDate(value: string | null) {
  if (!value) return 'Not started';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

function formatDuration(value: number, unit: PurchasablePlan['durationUnit']) {
  const label = unit.toLowerCase();
  return `${value} ${label}${value === 1 ? '' : 's'} of access`;
}

function getLedgerLabel(entry: WalletLedgerEntry) {
  if (entry.type === 'SUBSCRIPTION_GRANT') return 'Plan tokens added';
  if (entry.type === 'SERVICE_REDEMPTION') return 'Service redeemed';
  if (entry.type === 'TOP_UP') return 'Wallet top-up';
  if (entry.type === 'REFUND') return 'Refund';
  if (entry.type === 'EXPIRATION') return 'Tokens expired';
  return entry.type.replaceAll('_', ' ').toLowerCase();
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function MemberWalletView() {
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [plans, setPlans] = useState<PurchasablePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<PurchasablePlan | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');
  const [purchaseSuccess, setPurchaseSuccess] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [walletResult, plansResult] = await Promise.all([
        getWalletSummary(),
        getPurchasablePlans(),
      ]);
      setWallet(walletResult);
      setPlans(plansResult.filter((plan) => plan.isActive && plan.tier !== null));
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const plansByTier = useMemo(
    () =>
      plans.reduce<Partial<Record<MembershipTier, PurchasablePlan>>>((result, plan) => {
        if (plan.tier) result[plan.tier] = plan;
        return result;
      }, {}),
    [plans],
  );

  const completePurchase = async () => {
    if (!selectedPlan) return;
    setPurchasing(true);
    setPurchaseError('');
    setPurchaseSuccess('');
    try {
      const result: MembershipPurchaseResult = await purchaseMembershipPlan(selectedPlan.id);
      setWallet({
        balance: result.balance,
        member: result.member,
        remainingPurchases: result.remainingPurchases,
        ledgerEntries: result.ledgerEntries,
      });
      setPurchaseSuccess(
        `${result.purchase.planName} is active. ${result.purchase.tokensGranted} tokens were added to your wallet.`,
      );
      setSelectedPlan(null);
    } catch (error) {
      setPurchaseError(getErrorMessage(error));
    } finally {
      setPurchasing(false);
    }
  };

  const accessExpired =
    wallet?.member.membershipEndsAt !== null &&
    wallet?.member.membershipEndsAt !== undefined &&
    new Date(wallet.member.membershipEndsAt).getTime() < Date.now();

  if (loading) {
    return (
      <div className="mx-auto flex min-h-72 max-w-7xl items-center justify-center px-4">
        <LoaderCircle className="size-6 animate-spin text-primary" aria-label="Loading wallet" />
      </div>
    );
  }

  if (loadError && !wallet) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:px-10">
        <div className="rounded-2xl border border-error-container bg-error-container/40 p-5 text-sm text-on-error-container">
          <div className="flex items-start gap-3">
            <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-semibold">We couldn&apos;t load your wallet.</p>
              <p className="mt-1">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadData()}
                className="mt-3 font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <header>
        <p className="text-sm font-semibold text-primary">MEMBER ACCOUNT</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-on-surface">My wallet</h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Manage your gym access, plan purchases, and token balance.
        </p>
      </header>

      {purchaseSuccess && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <Check className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>{purchaseSuccess}</p>
        </div>
      )}
      {loadError && (
        <div className="rounded-2xl border border-error-container bg-error-container/40 p-4 text-sm text-on-error-container">
          Wallet updated, but we couldn&apos;t refresh the plan catalog: {loadError}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <article className="flex min-h-48 flex-col justify-between rounded-[28px] bg-primary-container p-6 text-on-primary-container sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium opacity-80">Available tokens</p>
              <p className="mt-3 text-5xl font-bold tracking-tight">
                {wallet?.balance.toLocaleString() ?? '0'}
              </p>
            </div>
            <span className="flex size-12 items-center justify-center rounded-full bg-white/50">
              <Coins className="size-6" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-6 text-sm opacity-80">
            Tokens are added when you purchase a plan and do not expire.
          </p>
        </article>

        <article className="rounded-[28px] bg-surface-container-low p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-on-surface-variant">Current membership</p>
              <p className="mt-2 text-xl font-bold text-on-surface">
                {wallet?.member.planName ?? 'No plan yet'}
              </p>
            </div>
            <span className="flex size-11 items-center justify-center rounded-full bg-surface-container-lowest text-primary">
              <Dumbbell className="size-5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-outline-variant/40 pt-4 text-sm">
            <span className="text-on-surface-variant">Access</span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                accessExpired ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {accessExpired ? 'Expired' : (wallet?.member.status ?? 'Unknown')}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-on-surface-variant">
            <CalendarDays className="size-4" aria-hidden="true" />
            {wallet?.member.membershipEndsAt
              ? `Through ${formatDate(wallet.member.membershipEndsAt)}`
              : 'No active access period'}
          </div>
        </article>
      </section>

      <section aria-labelledby="plans-heading" className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 id="plans-heading" className="text-xl font-bold text-on-surface">
              Choose a membership plan
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              Each purchase extends your access and adds that plan&apos;s tokens.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            Sample checkout · no payment charged
          </div>
        </div>
        <p className="text-xs text-on-surface-variant">
          Monthly purchase limits reset at the start of each calendar month (UTC).
        </p>

        {!plans.length ? (
          <div className="rounded-2xl bg-surface-container-low p-6 text-sm text-on-surface-variant">
            No membership plans are available for purchase right now.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {(['BRONZE', 'SILVER', 'GOLD'] as const).map((tier) => {
              const plan = plansByTier[tier];
              if (!plan) return null;
              const remaining = wallet?.remainingPurchases[tier] ?? 0;
              const tierStyle = TIER_STYLES[tier];
              return (
                <article
                  key={plan.id}
                  className={`flex flex-col rounded-[24px] border bg-surface-container-lowest p-5 ${tierStyle.accent}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${tierStyle.badge}`}>
                      {tier}
                    </span>
                    <span className="text-xs text-on-surface-variant">
                      {remaining} of {TIER_LIMITS[tier]} purchases left this month
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-on-surface">{plan.name}</h3>
                  {plan.description && (
                    <p className="mt-1 min-h-10 text-sm text-on-surface-variant">
                      {plan.description}
                    </p>
                  )}
                  <p className="mt-5 text-3xl font-bold tracking-tight text-on-surface">
                    {formatPrice(plan.priceCents)}
                  </p>
                  <p className="mt-1 text-sm text-on-surface-variant">
                    {formatDuration(plan.durationValue, plan.durationUnit)}
                  </p>
                  <div className="mt-5 space-y-2 border-t border-outline-variant/40 pt-4 text-sm text-on-surface-variant">
                    <p className="flex items-center gap-2">
                      <Coins className="size-4 text-primary" aria-hidden="true" />
                      {plan.monthlyTokenAllowance.toLocaleString()} tokens per purchase
                    </p>
                    {plan.perks.slice(0, 3).map((perk) => (
                      <p key={perk} className="flex items-center gap-2">
                        <Sparkles className="size-4 text-primary" aria-hidden="true" />
                        {perk}
                      </p>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={remaining <= 0 || wallet?.member.status !== 'ACTIVE'}
                    onClick={() => {
                      setPurchaseError('');
                      setSelectedPlan(plan);
                    }}
                    className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-surface-container-high disabled:text-on-surface-variant"
                  >
                    {remaining <= 0 ? 'Monthly limit reached' : 'Choose plan'}
                  </button>
                  {wallet?.member.status !== 'ACTIVE' && (
                    <p className="mt-2 text-center text-xs text-on-surface-variant">
                      Your membership account must be active to purchase.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="history-heading" className="space-y-4">
        <div>
          <h2 id="history-heading" className="text-xl font-bold text-on-surface">
            Wallet activity
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Your most recent token transactions.
          </p>
        </div>
        <div className="overflow-hidden rounded-[24px] bg-surface-container-lowest">
          {!wallet?.ledgerEntries.length ? (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <span className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-primary">
                <WalletCards className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-on-surface">No wallet activity yet</p>
              <p className="mt-1 text-sm text-on-surface-variant">
                Token grants and service redemptions will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant/40">
              {wallet.ledgerEntries.map((entry) => (
                <li key={entry.id} className="flex items-center gap-4 px-5 py-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-primary">
                    {entry.amount >= 0 ? (
                      <ArrowDownLeft className="size-5" aria-hidden="true" />
                    ) : (
                      <Coins className="size-5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-on-surface">
                      {getLedgerLabel(entry)}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-on-surface-variant">
                      <Clock3 className="size-3.5" aria-hidden="true" />
                      {formatDate(entry.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${
                        entry.amount >= 0 ? 'text-emerald-700' : 'text-on-surface'
                      }`}
                    >
                      {entry.amount > 0 ? '+' : ''}
                      {entry.amount.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-on-surface-variant">
                      Balance {entry.balanceAfter.toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
        >
          <section
            aria-labelledby="purchase-dialog-title"
            aria-modal="true"
            className="w-full max-w-md rounded-[28px] bg-surface-container-lowest p-6 shadow-xl"
            role="dialog"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-primary">
                  Sample checkout
                </p>
                <h2 id="purchase-dialog-title" className="mt-1 text-xl font-bold text-on-surface">
                  Confirm {selectedPlan.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close checkout"
                disabled={purchasing}
                onClick={() => setSelectedPlan(null)}
                className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container-low disabled:opacity-50"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-5 rounded-2xl bg-surface-container-low p-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-on-surface-variant">Plan</span>
                <span className="font-semibold text-on-surface">{selectedPlan.name}</span>
              </div>
              <div className="mt-3 flex justify-between gap-4 text-sm">
                <span className="text-on-surface-variant">Sample price</span>
                <span className="font-semibold text-on-surface">
                  {formatPrice(selectedPlan.priceCents)}
                </span>
              </div>
              <div className="mt-3 flex justify-between gap-4 text-sm">
                <span className="text-on-surface-variant">Tokens added</span>
                <span className="font-semibold text-on-surface">
                  {selectedPlan.monthlyTokenAllowance.toLocaleString()}
                </span>
              </div>
              <div className="mt-3 flex justify-between gap-4 text-sm">
                <span className="text-on-surface-variant">Access period</span>
                <span className="text-right font-semibold text-on-surface">
                  {formatDuration(selectedPlan.durationValue, selectedPlan.durationUnit)}
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm text-on-surface-variant">
              This is a simulated purchase. No payment method is used and no money will be charged.
            </p>
            {purchaseError && (
              <p className="mt-3 rounded-xl bg-error-container/40 p-3 text-sm text-on-error-container">
                {purchaseError}
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={purchasing}
                onClick={() => setSelectedPlan(null)}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-low disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={purchasing}
                onClick={() => void completePurchase()}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
              >
                {purchasing && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                {purchasing ? 'Completing purchase…' : 'Complete sample purchase'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
