import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  MemberStatus,
  MembershipTier,
  Prisma,
  PrismaClient,
  TransactionType,
  UserRole,
} from '@repo/database';
import { PRISMA } from '../../prisma/prisma.module.js';

const MONTHLY_PURCHASE_LIMITS: Record<MembershipTier, number> = {
  BRONZE: 4,
  SILVER: 2,
  GOLD: 1,
};

const TIERS = [MembershipTier.BRONZE, MembershipTier.SILVER, MembershipTier.GOLD];

function monthKey(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function addPlanDuration(start: Date, value: number, unit: 'DAY' | 'MONTH' | 'YEAR') {
  const end = new Date(start);
  if (unit === 'DAY') {
    end.setUTCDate(end.getUTCDate() + value);
    return end;
  }

  const months = unit === 'YEAR' ? value * 12 : value;
  const dayOfMonth = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + months);
  const lastDayOfMonth = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
  ).getUTCDate();
  end.setUTCDate(Math.min(dayOfMonth, lastDayOfMonth));
  return end;
}

@Injectable()
export class MemberWalletService {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  async getWallet(tenantId: string, clerkId: string) {
    const member = await this.findMember(this.prisma, tenantId, clerkId);
    const wallet = await this.prisma.memberWallet.findUnique({
      where: { memberId: member.id },
      include: {
        ledgerEntries: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    return this.buildWalletSummary(this.prisma, tenantId, member, wallet);
  }

  async purchasePlan(tenantId: string, clerkId: string, planId: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const now = new Date();
        const member = await this.findMember(tx, tenantId, clerkId);
        if (member.status !== MemberStatus.ACTIVE) {
          throw new ConflictException('Only active members can purchase a plan');
        }

        const plan = await tx.subscriptionPlan.findFirst({
          where: {
            id: planId,
            tenantId,
            isActive: true,
            OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
          },
        });
        if (!plan) throw new NotFoundException('Membership plan not found');
        if (!plan.tier) {
          throw new ConflictException('This plan is not configured for member purchases');
        }

        const purchaseMonth = monthKey(now);
        const purchaseCount = await tx.membershipPlanPurchase.count({
          where: {
            tenantId,
            memberId: member.id,
            tier: plan.tier,
            monthKey: purchaseMonth,
          },
        });
        const monthlyLimit = plan.monthlyPurchaseLimit ?? MONTHLY_PURCHASE_LIMITS[plan.tier];
        if (purchaseCount >= monthlyLimit) {
          throw new ConflictException(
            `You have reached the ${plan.tier.toLowerCase()} plan purchase limit for this month`,
          );
        }

        const currentMembershipEnd = member.membershipEndsAt;
        const accessStartsAt =
          currentMembershipEnd && currentMembershipEnd > now ? currentMembershipEnd : now;
        const accessEndsAt = addPlanDuration(accessStartsAt, plan.durationValue, plan.durationUnit);
        const membershipStartsAt =
          currentMembershipEnd && currentMembershipEnd > now
            ? (member.membershipStartsAt ?? now)
            : now;

        const purchase = await tx.membershipPlanPurchase.create({
          data: {
            tenantId,
            memberId: member.id,
            planId: plan.id,
            tier: plan.tier,
            planName: plan.name,
            priceCents: plan.priceCents,
            currency: plan.currency,
            tokensGranted: plan.monthlyTokenAllowance,
            monthKey: purchaseMonth,
            accessStartsAt,
            accessEndsAt,
            paymentMode: 'SIMULATED',
          },
        });

        const wallet = await tx.memberWallet.upsert({
          where: { memberId: member.id },
          create: { tenantId, memberId: member.id },
          update: {},
        });
        const updatedWallet = await tx.memberWallet.update({
          where: { id: wallet.id },
          data: {
            balance: { increment: plan.monthlyTokenAllowance },
            version: { increment: 1 },
            ...(plan.monthlyTokenAllowance > 0 ? { lastTxnAt: now } : {}),
          },
        });

        let ledgerEntry = null;
        if (plan.monthlyTokenAllowance > 0) {
          ledgerEntry = await tx.tokenLedger.create({
            data: {
              tenantId,
              walletId: wallet.id,
              memberId: member.id,
              type: TransactionType.SUBSCRIPTION_GRANT,
              amount: plan.monthlyTokenAllowance,
              balanceAfter: updatedWallet.balance,
              referenceId: purchase.id,
              metadata: {
                planName: plan.name,
                tier: plan.tier,
                paymentMode: 'SIMULATED',
              },
            },
          });
        }

        await tx.memberProfile.update({
          where: { id: member.id },
          data: {
            planId: plan.id,
            membershipStartsAt,
            membershipEndsAt: accessEndsAt,
          },
        });

        const remainingPurchases = await this.getRemainingPurchases(
          tx,
          tenantId,
          member.id,
          purchaseMonth,
          plan.tier,
          purchaseCount + 1,
          monthlyLimit,
        );
        const ledgerEntries = await tx.tokenLedger.findMany({
          where: { tenantId, memberId: member.id },
          orderBy: { createdAt: 'desc' },
          take: 50,
        });

        return {
          balance: updatedWallet.balance,
          member: {
            membershipNo: member.membershipNo,
            status: member.status,
            planName: plan.name,
            tier: plan.tier,
            membershipStartsAt,
            membershipEndsAt: accessEndsAt,
          },
          remainingPurchases,
          ledgerEntries,
          purchase: {
            id: purchase.id,
            planName: purchase.planName,
            tier: purchase.tier,
            priceCents: purchase.priceCents,
            currency: purchase.currency,
            tokensGranted: purchase.tokensGranted,
            accessStartsAt: purchase.accessStartsAt,
            accessEndsAt: purchase.accessEndsAt,
            paymentMode: purchase.paymentMode,
            createdAt: purchase.createdAt,
            ledgerEntryId: ledgerEntry?.id ?? null,
          },
        };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException(
          'A purchase was processed at the same time. Refresh your wallet and try again.',
        );
      }
      throw error;
    }
  }

  private async findMember(
    prisma: PrismaClient | Prisma.TransactionClient,
    tenantId: string,
    clerkId: string,
  ) {
    const user = await prisma.user.findFirst({
      where: { clerkId, tenantId, role: UserRole.MEMBER, isActive: true },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Member account not found');

    const member = await prisma.memberProfile.findFirst({
      where: { tenantId, userId: user.id },
      include: { plan: true },
    });
    if (!member) throw new NotFoundException('Member profile not found');
    return member;
  }

  private async buildWalletSummary(
    prisma: PrismaClient | Prisma.TransactionClient,
    tenantId: string,
    member: Awaited<ReturnType<MemberWalletService['findMember']>>,
    wallet: {
      balance: number;
      ledgerEntries: Array<{
        id: string;
        type: TransactionType;
        amount: number;
        balanceAfter: number;
        metadata: Prisma.JsonValue | null;
        createdAt: Date;
      }>;
    } | null,
  ) {
    const currentMonth = monthKey(new Date());
    const remainingPurchases = await Promise.all(
      TIERS.map(async (tier) => {
        const used = await prisma.membershipPlanPurchase.count({
          where: {
            tenantId,
            memberId: member.id,
            tier,
            monthKey: currentMonth,
          },
        });
        return [tier, Math.max(MONTHLY_PURCHASE_LIMITS[tier] - used, 0)] as const;
      }),
    );

    return {
      balance: wallet?.balance ?? 0,
      member: {
        membershipNo: member.membershipNo,
        status: member.status,
        planName: member.plan?.name ?? null,
        tier: member.plan?.tier ?? null,
        membershipStartsAt: member.membershipStartsAt,
        membershipEndsAt: member.membershipEndsAt,
      },
      remainingPurchases: Object.fromEntries(remainingPurchases) as Record<MembershipTier, number>,
      ledgerEntries: wallet?.ledgerEntries ?? [],
    };
  }

  private async getRemainingPurchases(
    prisma: PrismaClient | Prisma.TransactionClient,
    tenantId: string,
    memberId: string,
    month: string,
    purchasedTier: MembershipTier,
    updatedUsed: number,
    purchaseLimit: number,
  ) {
    const remaining = await Promise.all(
      TIERS.map(async (tier) => {
        if (tier === purchasedTier) {
          return [tier, Math.max(purchaseLimit - updatedUsed, 0)] as const;
        }
        const used = await prisma.membershipPlanPurchase.count({
          where: { tenantId, memberId, tier, monthKey: month },
        });
        return [tier, Math.max(MONTHLY_PURCHASE_LIMITS[tier] - used, 0)] as const;
      }),
    );
    return Object.fromEntries(remaining) as Record<MembershipTier, number>;
  }
}
