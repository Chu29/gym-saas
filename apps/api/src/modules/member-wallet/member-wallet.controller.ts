import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '@repo/database';
import { ClerkAuthGuard } from '../../auth/clerk-auth.guard.js';
import { CurrentClerkUser, TenantId } from '../../auth/decorators/auth-user.decorator.js';
import { Roles } from '../../auth/roles.decorator.js';
import { RolesGuard } from '../../auth/roles.guard.js';
import { PurchaseMembershipPlanDto } from './member-wallet.dto.js';
import { MemberWalletService } from './member-wallet.service.js';

@Controller('wallet')
@UseGuards(ClerkAuthGuard, RolesGuard)
@Roles(UserRole.MEMBER)
export class MemberWalletController {
  constructor(private readonly service: MemberWalletService) {}

  @Get()
  getWallet(@TenantId() tenantId: string, @CurrentClerkUser() user: { clerkId: string }) {
    return this.service.getWallet(tenantId, user.clerkId);
  }

  @Post('purchases')
  purchasePlan(
    @TenantId() tenantId: string,
    @CurrentClerkUser() user: { clerkId: string },
    @Body() dto: PurchaseMembershipPlanDto,
  ) {
    return this.service.purchasePlan(tenantId, user.clerkId, dto.planId);
  }
}
