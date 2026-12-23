import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ListQueryDto } from '@/common/list-query.dto';
import { RecipesService } from '@/recipes/recipes.service';
import { CreateRecipeDto } from '@/recipes/dto/create-recipe.dto';
import { UpdateRecipeDto } from '@/recipes/dto/update-recipe.dto';
import { AddRecipeIngredientDto } from '@/recipes/dto/add-recipe-ingredient.dto';
import { UpdateRecipeIngredientDto } from '@/recipes/dto/update-recipe-ingredient.dto';
import { DuplicateRecipeDto } from '@/recipes/dto/duplicate-recipe.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@ApiTags('recipes')
@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Get()
  findAll(@CurrentKitchen() kitchenId: number, @Query() query: ListQueryDto) {
    return this.recipesService.findAll(kitchenId, query);
  }

  @Get(':id')
  findOne(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.recipesService.findOne(kitchenId, id);
  }

  @Post()
  create(@CurrentKitchen() kitchenId: number, @Body() dto: CreateRecipeDto) {
    return this.recipesService.create(kitchenId, dto);
  }

  @Post(':id/duplicate')
  duplicate(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DuplicateRecipeDto,
  ) {
    return this.recipesService.duplicate(kitchenId, id, dto);
  }

  @Patch(':id')
  update(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRecipeDto,
  ) {
    return this.recipesService.update(kitchenId, id, dto);
  }

  @Delete(':id')
  delete(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.recipesService.delete(kitchenId, id);
  }

  @Post(':id/ingredients')
  addIngredient(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddRecipeIngredientDto,
  ) {
    return this.recipesService.addIngredient(kitchenId, id, dto);
  }

  @Patch(':id/ingredients/:recipeIngredientId')
  updateIngredient(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Param('recipeIngredientId', ParseIntPipe) recipeIngredientId: number,
    @Body() dto: UpdateRecipeIngredientDto,
  ) {
    return this.recipesService.updateIngredient(kitchenId, id, recipeIngredientId, dto);
  }

  @Delete(':id/ingredients/:recipeIngredientId')
  deleteIngredient(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Param('recipeIngredientId', ParseIntPipe) recipeIngredientId: number,
  ) {
    return this.recipesService.deleteIngredient(kitchenId, id, recipeIngredientId);
  }
}
