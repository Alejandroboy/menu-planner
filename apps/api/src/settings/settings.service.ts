import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { UpdateSettingsDto } from '@/settings/dto/update-settings.dto';

const DEFAULTS = {
  id: 1,
  name: 'Меню',
  weekStartsOn: 1,
  catalogPublic: false,
  breakfastLabel: 'Завтрак',
  lunchLabel: 'Обед',
  dinnerLabel: 'Ужин',
  snackLabel: 'Перекус',
  snackEnabled: true,
};

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const current = await this.prisma.kitchenSettings.findUnique({ where: { id: 1 } });
    if (current) {
      return current;
    }
    return this.prisma.kitchenSettings.create({ data: DEFAULTS });
  }

  async update(dto: UpdateSettingsDto) {
    await this.get();
    return this.prisma.kitchenSettings.update({
      where: { id: 1 },
      data: dto,
    });
  }

  async isCatalogPublic() {
    const settings = await this.get();
    return settings.catalogPublic;
  }
}
