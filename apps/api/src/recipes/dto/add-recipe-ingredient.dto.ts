import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

export class AddRecipeIngredientDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  ingredientId: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  grossWeightG: number;

  @IsBoolean()
  @IsOptional()
  applyColdProcessing?: boolean;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  processingTypeId: number;
}
