import { Transform, Type } from 'class-transformer';
import {
  IsString,
  IsInt,
  IsNumber,
  Min,
  Max,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  ValidateIf,
} from 'class-validator';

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

  @Type(() => Number)
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsInt()
  @Min(1)
  supplierId?: number | null;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(50)
  packName?: string | null;

  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0.001)
  packSize?: number | null;
}
