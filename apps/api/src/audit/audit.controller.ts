import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CurrentKitchen } from '@/auth/current-kitchen';

@Controller('audit')
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  findAll(@CurrentKitchen() kitchenId: number) {
    return this.prisma.auditEvent.findMany({
      where: { kitchenId },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        username: true,
        action: true,
        path: true,
        createdAt: true,
      },
    });
  }
}
