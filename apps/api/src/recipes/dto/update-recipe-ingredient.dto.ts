import { PartialType } from '@nestjs/swagger';
import { AddRecipeIngredientDto } from '@/recipes/dto/add-recipe-ingredient.dto';

export class UpdateRecipeIngredientDto extends PartialType(AddRecipeIngredientDto) {}
