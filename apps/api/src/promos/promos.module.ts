import { Module } from '@nestjs/common';
import { PromosService } from '@/promos/promos.service';

@Module({
  providers: [PromosService],
  exports: [PromosService],
})
export class PromosModule {}
