import { Module } from '@nestjs/common';
import { PlatformController } from '@/platform/platform.controller';
import { PlatformService } from '@/platform/platform.service';
import { PromosModule } from '@/promos/promos.module';

@Module({
  imports: [PromosModule],
  controllers: [PlatformController],
  providers: [PlatformService],
})
export class PlatformModule {}
