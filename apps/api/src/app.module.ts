import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { MemberWalletModule } from './modules/member-wallet/member-wallet.module.js';
import { MemberModule } from './modules/members/member.module.js';
import { MembershipPlanModule } from './modules/membership-plans/membership-plan.module.js';
import { SuperAdminModule } from './modules/super-admin/super-admin.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { PublicCatalogModule } from './public-catalog/public-catalog.module.js';
import { ServicesModule } from './services/services.module.js';
import { TenantController } from './tenant/tenant.controller.js';
import { TenantService } from './tenant/tenant.service.js';
import { WebhooksModule } from './webhooks/webhooks.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    MemberModule,
    MemberWalletModule,
    MembershipPlanModule,
    PublicCatalogModule,
    ServicesModule,
    WebhooksModule,
    SuperAdminModule,
  ],
  controllers: [AppController, TenantController],
  providers: [AppService, TenantService],
})
export class AppModule {}
