import { PartialType } from '@nestjs/swagger';
import { AddMenuPlanItemDto } from '@/menu-plans/dto/add-menu-plan-item.dto';

export class UpdateMenuPlanItemDto extends PartialType(AddMenuPlanItemDto) {}
