import { Type } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';

export class ScaleMenuPlanServingsDto {
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  @Max(100)
  factor: number;
}
