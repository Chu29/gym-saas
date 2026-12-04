import { apiFetch } from '../../../lib/api-client';

export type MembershipTier = 'BRONZE' | 'SILVER' | 'GOLD';
export type MemberStatus = 'ACTIVE' | 'FROZEN' | 'CANCELLED';
export type DurationUnit = 'DAY' | 'MONTH' | 'YEAR';

export interface WalletLedgerEntry {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface WalletSummary {
  balance: number;
  member: {
    membershipNo: string;
    status: MemberStatus;
    planName: string | null;
    tier: MembershipTier | null;
    membershipStartsAt: string | null;
    membershipEndsAt: string | null;
  };
  remainingPurchases: Record<MembershipTier, number>;
  ledgerEntries: WalletLedgerEntry[];
}

export interface PurchasablePlan {
  id: string;
  name: string;
  description: string | null;
  tier: MembershipTier | null;
  monthlyPurchaseLimit: number | null;
  monthlyTokenAllowance: number;
  priceCents: number;
  currency: string;
  durationValue: number;
  durationUnit: DurationUnit;
  perks: string[];
  isActive: boolean;
}

export interface MembershipPurchaseResult extends WalletSummary {
  purchase: {
    id: string;
    planName: string;
    tier: MembershipTier;
    priceCents: number;
    currency: string;
    tokensGranted: number;
    accessStartsAt: string;
    accessEndsAt: string;
    paymentMode: 'SIMULATED';
    createdAt: string;
    ledgerEntryId: string | null;
  };
}

export function getWalletSummary() {
  return apiFetch<WalletSummary>('/wallet');
}

export function getPurchasablePlans() {
  return apiFetch<PurchasablePlan[]>('/membership-plans?activeOnly=true');
}

export function purchaseMembershipPlan(planId: string) {
  return apiFetch<MembershipPurchaseResult>('/wallet/purchases', {
    method: 'POST',
    body: JSON.stringify({ planId }),
  });
}
