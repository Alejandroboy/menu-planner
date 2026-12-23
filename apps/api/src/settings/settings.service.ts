import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { UpdateSettingsDto } from '@/settings/dto/update-settings.dto';
import { KitchensService } from '@/kitchens/kitchens.service';

const DEFAULTS = {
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
  constructor(
    private readonly prisma: PrismaService,
    private readonly kitchens: KitchensService,
  ) {}

  async defaultKitchenId() {
    return this.kitchens.defaultKitchenId();
  }

  async get(kitchenId?: number) {
    const id = kitchenId ?? (await this.defaultKitchenId());
    const current = await this.prisma.kitchenSettings.findUnique({ where: { kitchenId: id } });
    if (current) {
      return current;
    }
    return this.prisma.kitchenSettings.create({ data: { kitchenId: id, ...DEFAULTS } });
  }

  async update(kitchenId: number, dto: UpdateSettingsDto) {
    await this.get(kitchenId);
    return this.prisma.kitchenSettings.update({
      where: { kitchenId },
      data: dto,
    });
  }

  async isCatalogPublic() {
    const settings = await this.get();
    return settings.catalogPublic;
  }
}
