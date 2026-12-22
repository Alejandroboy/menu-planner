import { Body, Controller, Get, Patch } from '@nestjs/common';
import { SettingsService } from '@/settings/settings.service';
import { UpdateSettingsDto } from '@/settings/dto/update-settings.dto';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  get() {
    return this.settingsService.get();
  }

  @Patch()
  update(@Body() dto: UpdateSettingsDto) {
    return this.settingsService.update(dto);
  }
}
