import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateMenuPlanDto } from '@/menu-plans/dto/create-menu-plan.dto';

export class UpdateMenuPlanDto extends PartialType(CreateMenuPlanDto) {
  @IsOptional()
  @IsBoolean()
  archived?: boolean;
}
