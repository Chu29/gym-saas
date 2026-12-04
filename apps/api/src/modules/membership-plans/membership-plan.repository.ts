import { Inject, Injectable } from '@nestjs/common';
import { MembershipTier, PrismaClient } from '@repo/database';
import { PRISMA_CLIENT } from '../../database/prisma.module.js';
import { CreateMembershipPlanDto, UpdateMembershipPlanDto } from './membership-plan.dto.js';

@Injectable()
export class MembershipPlanRepository {
  constructor(@Inject(PRISMA_CLIENT) private readonly prisma: PrismaClient) {}

  create(tenantId: string, dto: CreateMembershipPlanDto, monthlyPurchaseLimit: number) {
    return this.prisma.subscriptionPlan.create({
      data: { ...dto, monthlyPurchaseLimit, tenantId },
    });
  }

  findAll(tenantId: string, activeOnly = false) {
    return this.prisma.subscriptionPlan.findMany({
      where: {
        tenantId,
        OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return this.prisma.subscriptionPlan.findFirst({
      where: {
        id,
        tenantId,
        OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
      },
    });
  }

  findByTier(tenantId: string, tier: MembershipTier, excludeId?: string) {
    return this.prisma.subscriptionPlan.findFirst({
      where: {
        tenantId,
        tier,
        OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  update(tenantId: string, id: string, dto: UpdateMembershipPlanDto) {
    return this.prisma.subscriptionPlan.updateMany({
      where: {
        id,
        tenantId,
        OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
      },
      data: dto,
    });
  }

  markDeleted(tenantId: string, id: string, deletedAt: Date) {
    return this.prisma.subscriptionPlan.updateMany({
      where: {
        id,
        tenantId,
        OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
      },
      data: { deletedAt, isActive: false },
    });
  }
}
