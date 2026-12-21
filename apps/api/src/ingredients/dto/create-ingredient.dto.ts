import { Transform, Type } from 'class-transformer';
import { IsString, IsInt, IsNumber, Min, Max, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateIngredientDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  unitId: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0.001)
  gramsPerUnit: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0.001)
  @Max(5)
  lossCold: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0.001)
  @Max(5)
  lossFry: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0.001)
  @Max(5)
  lossBoil: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0.001)
  @Max(5)
  lossBake: number;
}
