import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { IngredientsModule } from './ingredients/ingredients.module';
import { RecipesModule } from './recipes/recipes.module';
import { MenuPlansModule } from './menu-plans/menu-plans.module';
import { TripsModule } from './trips/trips.module';
import { ShoppingModule } from './shopping/shopping.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AuditModule } from './audit/audit.module';
import { CatalogModule } from './catalog/catalog.module';
import { HealthModule } from './health/health.module';
import { SettingsModule } from './settings/settings.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { InvitesModule } from './invites/invites.module';
import { BackupModule } from './backup/backup.module';
import { KitchensModule } from './kitchens/kitchens.module';
import { PromosModule } from './promos/promos.module';
import { PlatformModule } from './platform/platform.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    KitchensModule,
    PromosModule,
    PlatformModule,
    IngredientsModule,
    RecipesModule,
    MenuPlansModule,
    TripsModule,
    ShoppingModule,
    AuthModule,
    UsersModule,
    AuditModule,
    CatalogModule,
    HealthModule,
    SettingsModule,
    SuppliersModule,
    InvitesModule,
    BackupModule,
  ],
})
export class AppModule {}
