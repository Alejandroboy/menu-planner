import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { ShoppingService } from '@/shopping/shopping.service';
import { CombinedShoppingQueryDto } from '@/shopping/dto/combined-shopping-query.dto';
import { ShoppingChecklistQueryDto } from '@/shopping/dto/shopping-checklist-query.dto';
import { UpdateShoppingCheckDto } from '@/shopping/dto/update-shopping-check.dto';
import { ResetShoppingChecklistDto } from '@/shopping/dto/reset-shopping-checklist.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@ApiTags('shopping')
@Controller('shopping')
export class ShoppingController {
  constructor(private shoppingService: ShoppingService) {}

  @Get()
  getCombinedShoppingList(
    @CurrentKitchen() kitchenId: number,
    @Query() query: CombinedShoppingQueryDto,
  ) {
    return this.shoppingService.getCombinedShoppingList(kitchenId, {
      planIds: query.planIds,
      from: query.from,
      to: query.to,
      tripId: query.tripId,
    });
  }

  @Get('checklist')
  getChecklist(@CurrentKitchen() kitchenId: number, @Query() query: ShoppingChecklistQueryDto) {
    return this.shoppingService.getChecklist(kitchenId, query.scope);
  }

  @Put('checklist')
  setChecklistItem(@CurrentKitchen() kitchenId: number, @Body() dto: UpdateShoppingCheckDto) {
    return this.shoppingService.setChecklistItem(kitchenId, dto.scope, dto.name, dto.checked);
  }

  @Post('checklist/reset')
  resetChecklist(@CurrentKitchen() kitchenId: number, @Body() dto: ResetShoppingChecklistDto) {
    return this.shoppingService.resetChecklist(kitchenId, dto.scope);
  }

  @Get(':id')
  getShoppingList(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.shoppingService.getShoppingList(kitchenId, id);
  }
}
