import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ListQueryDto } from '@/common/list-query.dto';
import { RecipesService } from '@/recipes/recipes.service';
import { CreateRecipeDto } from '@/recipes/dto/create-recipe.dto';
import { UpdateRecipeDto } from '@/recipes/dto/update-recipe.dto';
import { AddRecipeIngredientDto } from '@/recipes/dto/add-recipe-ingredient.dto';
import { UpdateRecipeIngredientDto } from '@/recipes/dto/update-recipe-ingredient.dto';
import { DuplicateRecipeDto } from '@/recipes/dto/duplicate-recipe.dto';

@ApiTags('recipes')
@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Get()
  findAll(@Query() query: ListQueryDto) {
    return this.recipesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.recipesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateRecipeDto) {
    return this.recipesService.create(dto);
  }

  @Post(':id/duplicate')
  duplicate(@Param('id', ParseIntPipe) id: number, @Body() dto: DuplicateRecipeDto) {
    return this.recipesService.duplicate(id, dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRecipeDto) {
    return this.recipesService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.recipesService.delete(id);
  }

  @Post(':id/ingredients')
  addIngredient(@Param('id', ParseIntPipe) id: number, @Body() dto: AddRecipeIngredientDto) {
    return this.recipesService.addIngredient(id, dto);
  }

  @Patch(':id/ingredients/:recipeIngredientId')
  updateIngredient(
    @Param('id', ParseIntPipe) id: number,
    @Param('recipeIngredientId', ParseIntPipe) recipeIngredientId: number,
    @Body() dto: UpdateRecipeIngredientDto,
  ) {
    return this.recipesService.updateIngredient(id, recipeIngredientId, dto);
  }

  @Delete(':id/ingredients/:recipeIngredientId')
  deleteIngredient(
    @Param('id', ParseIntPipe) id: number,
    @Param('recipeIngredientId', ParseIntPipe) recipeIngredientId: number,
  ) {
    return this.recipesService.deleteIngredient(id, recipeIngredientId);
  }
}
