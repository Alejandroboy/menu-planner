import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function trim(value: unknown) {
  return typeof value === 'string' ? value.trim() : value;
}

export class UpdateSettingsDto {
  @Transform(({ value }) => trim(value))
  @IsOptional()
  @IsString()
  @MaxLength(80)
  name?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(6)
  weekStartsOn?: number;

  @IsOptional()
  @IsBoolean()
  catalogPublic?: boolean;

  @Transform(({ value }) => trim(value))
  @IsOptional()
  @IsString()
  @MaxLength(40)
  breakfastLabel?: string;

  @Transform(({ value }) => trim(value))
  @IsOptional()
  @IsString()
  @MaxLength(40)
  lunchLabel?: string;

  @Transform(({ value }) => trim(value))
  @IsOptional()
  @IsString()
  @MaxLength(40)
  dinnerLabel?: string;

  @Transform(({ value }) => trim(value))
  @IsOptional()
  @IsString()
  @MaxLength(40)
  snackLabel?: string;

  @IsOptional()
  @IsBoolean()
  snackEnabled?: boolean;
}
