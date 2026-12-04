import { getAuth } from '@clerk/express';
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRole } from '@repo/database';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = getAuth(request)?.userId;

    if (!userId) {
      throw new UnauthorizedException('Authentication token required');
    }

    const user = await this.prisma.user.findUnique({
      where: { clerkId: userId },
      select: { tenantId: true, role: true, isActive: true },
    });
    if (user && !user.isActive) throw new UnauthorizedException('User account is inactive');

    request.user = {
      clerkId: userId,
      role: user?.role ?? UserRole.MEMBER,
      tenantId: user?.tenantId ?? undefined,
    };

    return true;
  }
}
