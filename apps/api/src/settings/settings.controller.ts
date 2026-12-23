import { Body, Controller, Get, Patch } from '@nestjs/common';
import { SettingsService } from '@/settings/settings.service';
import { UpdateSettingsDto } from '@/settings/dto/update-settings.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  get(@CurrentKitchen() kitchenId: number) {
    return this.settingsService.get(kitchenId);
  }

  @Patch()
  update(@CurrentKitchen() kitchenId: number, @Body() dto: UpdateSettingsDto) {
    return this.settingsService.update(kitchenId, dto);
  }
}
