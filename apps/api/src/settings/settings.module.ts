import { Module } from '@nestjs/common';
import { SettingsController } from '@/settings/settings.controller';
import { SettingsService } from '@/settings/settings.service';
import { KitchensModule } from '@/kitchens/kitchens.module';

@Module({
  imports: [KitchensModule],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {}
