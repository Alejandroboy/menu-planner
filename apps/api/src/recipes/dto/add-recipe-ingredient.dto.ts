import { IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

export class AddRecipeIngredientDto {
  @IsInt()
  @Min(1)
  ingredientId: number;

  @IsInt()
  @Min(0)
  grossWeightG: number;

  @IsBoolean()
  @IsOptional()
  applyColdProcessing?: boolean;

  @IsInt()
  @Min(1)
  processingTypeId: number;
}
