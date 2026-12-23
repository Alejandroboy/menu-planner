import { Module } from '@nestjs/common';
import { KitchensService } from '@/kitchens/kitchens.service';

@Module({
  providers: [KitchensService],
  exports: [KitchensService],
})
export class KitchensModule {}
