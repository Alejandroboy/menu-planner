import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '@/auth/auth.types';
import { PlatformService } from '@/platform/platform.service';
import { CreatePromoDto } from '@/platform/dto/create-promo.dto';
import { ResetPasswordDto } from '@/platform/dto/reset-password.dto';

@Controller('platform')
export class PlatformController {
  constructor(private readonly platform: PlatformService) {}

  @Get('kitchens')
  listKitchens() {
    return this.platform.listKitchens();
  }

  @Get('promos')
  listPromos() {
    return this.platform.listPromos();
  }

  @Post('promos')
  createPromo(@Body() dto: CreatePromoDto, @Req() request: AuthenticatedRequest) {
    return this.platform.createPromo(dto, request.user?.id ?? 0);
  }

  @Patch('promos/:id')
  revokePromo(@Param('id', ParseIntPipe) id: number) {
    return this.platform.revokePromo(id);
  }

  @Post('users/:id/password')
  resetPassword(@Param('id', ParseIntPipe) id: number, @Body() dto: ResetPasswordDto) {
    return this.platform.resetPassword(id, dto.password);
  }
}
