import { ApiTags } from '@nestjs/swagger';
import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ShoppingService } from '@/shopping/shopping.service';
import { CombinedShoppingQueryDto } from '@/shopping/dto/combined-shopping-query.dto';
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
    return this.shoppingService.getCombinedShoppingList(kitchenId, query);
  }

  @Get(':id')
  getShoppingList(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.shoppingService.getShoppingList(kitchenId, id);
  }
}
