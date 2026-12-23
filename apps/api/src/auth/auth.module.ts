import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from '@/auth/auth.controller';
import { AuthService } from '@/auth/auth.service';
import { SessionAuthGuard } from '@/auth/auth.guard';
import { LoginAttemptLimiter, PrismaAttemptStore } from '@/auth/login-attempt-limiter';
import { PrismaService } from '@/prisma/prisma.service';
import { SettingsModule } from '@/settings/settings.module';
import { KitchensModule } from '@/kitchens/kitchens.module';
import { PromosModule } from '@/promos/promos.module';

@Module({
  imports: [SettingsModule, KitchensModule, PromosModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: LoginAttemptLimiter,
      useFactory: (prisma: PrismaService) =>
        new LoginAttemptLimiter({ store: new PrismaAttemptStore(prisma) }),
      inject: [PrismaService],
    },
    {
      provide: APP_GUARD,
      useClass: SessionAuthGuard,
    },
  ],
  exports: [AuthService],
})
export class AuthModule {}
