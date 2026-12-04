import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { MemberWalletController } from './member-wallet.controller.js';
import { MemberWalletService } from './member-wallet.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [MemberWalletController],
  providers: [MemberWalletService],
})
export class MemberWalletModule {}
