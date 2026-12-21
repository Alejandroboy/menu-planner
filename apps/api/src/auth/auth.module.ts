import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from '@/auth/auth.controller';
import { AuthService } from '@/auth/auth.service';
import { WriteAuthGuard } from '@/auth/auth.guard';
import { LoginAttemptLimiter } from '@/auth/login-attempt-limiter';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: LoginAttemptLimiter,
      useFactory: () => new LoginAttemptLimiter(),
    },
    {
      provide: APP_GUARD,
      useClass: WriteAuthGuard,
    },
  ],
})
export class AuthModule {}
