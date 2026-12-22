import { Module } from '@nestjs/common';
import { SuppliersController } from '@/suppliers/suppliers.controller';
import { SuppliersService } from '@/suppliers/suppliers.service';

@Module({
  controllers: [SuppliersController],
  providers: [SuppliersService],
})
export class SuppliersModule {}
