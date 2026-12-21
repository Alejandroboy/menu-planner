import { Type } from 'class-transformer';
import { IsEnum, IsInt, Min } from 'class-validator';
import { MealType } from '@prisma/client';

export class AddMenuPlanItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  recipeId: number;

  @IsEnum(MealType)
  mealType: MealType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  servings: number;
}
