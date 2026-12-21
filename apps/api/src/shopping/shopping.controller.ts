import { ApiTags } from '@nestjs/swagger';
import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ShoppingService } from '@/shopping/shopping.service';
import { CombinedShoppingQueryDto } from '@/shopping/dto/combined-shopping-query.dto';

@ApiTags('shopping')
@Controller('shopping')
export class ShoppingController {
  constructor(private shoppingService: ShoppingService) {}

  @Get()
  getCombinedShoppingList(@Query() query: CombinedShoppingQueryDto) {
    return this.shoppingService.getCombinedShoppingList(query);
  }

  @Get(':id')
  getShoppingList(@Param('id', ParseIntPipe) id: number) {
    return this.shoppingService.getShoppingList(id);
  }
}
