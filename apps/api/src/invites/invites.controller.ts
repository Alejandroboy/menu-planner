import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Query, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '@/auth/auth.types';
import { InvitesService } from '@/invites/invites.service';
import { CreateInviteDto } from '@/invites/dto/create-invite.dto';
import { AcceptInviteDto } from '@/invites/dto/accept-invite.dto';

@Controller('invites')
export class InvitesController {
  constructor(private readonly invitesService: InvitesService) {}

  @Get()
  findAll() {
    return this.invitesService.findAll();
  }

  @Get('preview')
  preview(@Query('token') token: string) {
    return this.invitesService.preview(token);
  }

  @Post()
  create(@Body() dto: CreateInviteDto, @Req() request: AuthenticatedRequest) {
    return this.invitesService.create(dto, request.user?.id ?? 0);
  }

  @Post('accept')
  accept(@Body() dto: AcceptInviteDto) {
    return this.invitesService.accept(dto);
  }

  @Delete(':id')
  revoke(@Param('id', ParseIntPipe) id: number) {
    return this.invitesService.revoke(id);
  }
}
