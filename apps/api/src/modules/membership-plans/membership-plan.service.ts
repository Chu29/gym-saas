import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { MembershipTier } from '@repo/database';
import { Prisma } from '@repo/database';
import { CreateMembershipPlanDto, UpdateMembershipPlanDto } from './membership-plan.dto.js';
import { MembershipPlanRepository } from './membership-plan.repository.js';

const MONTHLY_PURCHASE_LIMITS: Record<MembershipTier, number> = {
  BRONZE: 4,
  SILVER: 2,
  GOLD: 1,
};

@Injectable()
export class MembershipPlanService {
  constructor(private readonly repo: MembershipPlanRepository) {}

  async create(tenantId: string, dto: CreateMembershipPlanDto) {
    const existingTier = await this.repo.findByTier(tenantId, dto.tier);
    if (existingTier) {
      throw new ConflictException(`A ${dto.tier.toLowerCase()} plan already exists for this gym`);
    }

    try {
      return await this.repo.create(tenantId, dto, MONTHLY_PURCHASE_LIMITS[dto.tier]);
    } catch (err: unknown) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException(`A plan named "${dto.name}" already exists for this gym`);
      }
      throw err;
    }
  }

  findAll(tenantId: string, activeOnly = false) {
    return this.repo.findAll(tenantId, activeOnly);
  }

  async findOne(tenantId: string, id: string) {
    const plan = await this.repo.findOne(tenantId, id);
    if (!plan) throw new NotFoundException('Membership plan not found');
    return plan;
  }

  async update(tenantId: string, id: string, dto: UpdateMembershipPlanDto) {
    const current = await this.repo.findOne(tenantId, id);
    if (!current) throw new NotFoundException('Membership plan not found');

    if (dto.tier && dto.tier !== current.tier) {
      const existingTier = await this.repo.findByTier(tenantId, dto.tier, id);
      if (existingTier) {
        throw new ConflictException(`A ${dto.tier.toLowerCase()} plan already exists for this gym`);
      }
    }

    const updateData = {
      ...dto,
      ...(dto.tier ? { monthlyPurchaseLimit: MONTHLY_PURCHASE_LIMITS[dto.tier] } : {}),
    };
    const { count } = await this.repo.update(tenantId, id, updateData);
    if (count === 0) throw new NotFoundException('Membership plan not found');
    return this.repo.findOne(tenantId, id);
  }

  async delete(tenantId: string, id: string) {
    const { count } = await this.repo.markDeleted(tenantId, id, new Date());
    if (count === 0) throw new NotFoundException('Membership plan not found');
    return { id, deleted: true };
  }
}
