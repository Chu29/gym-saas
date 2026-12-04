export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'HALF_YEARLY' | 'ANNUAL';
export type DurationUnit = 'DAY' | 'MONTH' | 'YEAR';
export type MembershipTier = 'BRONZE' | 'SILVER' | 'GOLD';

export interface MembershipPlan {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  tier: MembershipTier | null;
  monthlyPurchaseLimit: number | null;
  monthlyTokenAllowance: number;
  priceCents: number;
  durationValue: number;
  durationUnit: DurationUnit;
  billingCycle: BillingCycle;
  perks: string[];
  isActive: boolean;
  createdAt: string;
  deletedAt: string | null;
}
