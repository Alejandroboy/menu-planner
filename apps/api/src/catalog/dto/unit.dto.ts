import { Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateUnitDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;

  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0.001)
  gramsPerUnit?: number | null;
}

export class UpdateUnitDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name?: string;

  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0.001)
  gramsPerUnit?: number | null;
}
