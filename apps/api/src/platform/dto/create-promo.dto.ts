import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreatePromoDto {
  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(40)
  code?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  maxUses?: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  note?: string;
}
