import { ApiTags } from '@nestjs/swagger';
import { Controller, Get, Param, ParseIntPipe, Post, Body, Patch, Delete, Query } from '@nestjs/common';
import { ListQueryDto } from '@/common/list-query.dto';
import { IngredientsService } from './ingredients.service';
import { CreateIngredientDto } from '@/ingredients/dto/create-ingredient.dto';
import { UpdateIngredientDto } from '@/ingredients/dto/update-ingredient.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@ApiTags('ingredients')
@Controller('ingredients')
export class IngredientsController {
  constructor(private readonly ingredientsService: IngredientsService) {}

  @Get()
  findAll(@CurrentKitchen() kitchenId: number, @Query() query: ListQueryDto) {
    return this.ingredientsService.findAll(kitchenId, query);
  }

  @Get(':id')
  findOne(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.ingredientsService.findOne(kitchenId, id);
  }

  @Post()
  create(@CurrentKitchen() kitchenId: number, @Body() dto: CreateIngredientDto) {
    return this.ingredientsService.create(kitchenId, dto);
  }

  @Patch(':id')
  update(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateIngredientDto,
  ) {
    return this.ingredientsService.update(kitchenId, id, dto);
  }

  @Delete(':id')
  delete(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.ingredientsService.delete(kitchenId, id);
  }
}
