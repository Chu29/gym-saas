import { Controller, Get, Inject } from '@nestjs/common';
import type { PrismaClient } from '@repo/database';
import { PRISMA } from '../prisma/prisma.module.js';

@Controller('public-catalog')
export class PublicCatalogController {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  @Get('saas-plans')
  listSaasPlans() {
    return this.prisma.saasPlan.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        priceCents: true,
        currency: true,
        maxMembers: true,
        maxStaff: true,
        description: true,
      },
      orderBy: { priceCents: 'asc' },
    });
  }
}
