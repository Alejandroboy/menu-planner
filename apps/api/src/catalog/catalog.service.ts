import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class CatalogService {
  constructor(private readonly prismaService: PrismaService) {}

  findUnits() {
    return this.prismaService.unit.findMany({
      orderBy: { id: 'asc' },
    });
  }

  findProcessingTypes() {
    return this.prismaService.processingType.findMany({
      orderBy: { id: 'asc' },
    });
  }
}
