import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Query, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '@/auth/auth.types';
import { InvitesService } from '@/invites/invites.service';
import { CreateInviteDto } from '@/invites/dto/create-invite.dto';
import { AcceptInviteDto } from '@/invites/dto/accept-invite.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@Controller('invites')
export class InvitesController {
  constructor(private readonly invitesService: InvitesService) {}

  @Get()
  findAll(@CurrentKitchen() kitchenId: number) {
    return this.invitesService.findAll(kitchenId);
  }

  @Get('preview')
  preview(@Query('token') token: string) {
    return this.invitesService.preview(token);
  }

  @Post()
  create(
    @CurrentKitchen() kitchenId: number,
    @Body() dto: CreateInviteDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.invitesService.create(kitchenId, dto, request.user?.id ?? 0);
  }

  @Post('accept')
  accept(@Body() dto: AcceptInviteDto) {
    return this.invitesService.accept(dto);
  }

  @Delete(':id')
  revoke(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.invitesService.revoke(kitchenId, id);
  }
}
