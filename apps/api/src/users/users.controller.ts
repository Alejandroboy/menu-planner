import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '@/auth/auth.types';
import { UsersService } from '@/users/users.service';
import { CreateUserDto } from '@/users/dto/create-user.dto';
import { UpdateUserDto } from '@/users/dto/update-user.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(@CurrentKitchen() kitchenId: number) {
    return this.usersService.findAll(kitchenId);
  }

  @Post()
  create(@CurrentKitchen() kitchenId: number, @Body() dto: CreateUserDto) {
    return this.usersService.create(kitchenId, dto);
  }

  @Patch(':id')
  update(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.usersService.update(kitchenId, id, dto, request.user?.id ?? 0);
  }

  @Post(':id/revoke-sessions')
  revokeSessions(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.usersService.revokeSessions(kitchenId, id);
  }
}
