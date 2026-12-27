import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class CreateTripDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  startDate: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(14)
  days: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  servings: number;
}
