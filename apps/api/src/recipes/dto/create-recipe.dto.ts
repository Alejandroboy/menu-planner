import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateRecipeDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  portionWeightG?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  defaultServings: number;

  @IsString()
  @IsOptional()
  description?: string;
}
