import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ListQueryDto } from '@/common/list-query.dto';
import { MenuPlansService } from '@/menu-plans/menu-plans.service';
import { CreateMenuPlanDto } from '@/menu-plans/dto/create-menu-plan.dto';
import { UpdateMenuPlanDto } from '@/menu-plans/dto/update-menu-plan.dto';
import { AddMenuPlanItemDto } from '@/menu-plans/dto/add-menu-plan-item.dto';
import { UpdateMenuPlanItemDto } from '@/menu-plans/dto/update-menu-plan-item.dto';
import { DuplicateMenuPlanDto } from '@/menu-plans/dto/duplicate-menu-plan.dto';
import { ScaleMenuPlanServingsDto } from '@/menu-plans/dto/scale-menu-plan-servings.dto';
import { ArchiveBeforeDto } from '@/menu-plans/dto/archive-before.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@ApiTags('menu-plans')
@Controller('menu-plans')
export class MenuPlansController {
  constructor(private readonly menuPlansService: MenuPlansService) {}

  @Get()
  findAll(@CurrentKitchen() kitchenId: number, @Query() query: ListQueryDto) {
    return this.menuPlansService.findAll(kitchenId, query);
  }

  @Post('archive-before')
  archiveBefore(@CurrentKitchen() kitchenId: number, @Body() dto: ArchiveBeforeDto) {
    return this.menuPlansService.archiveBefore(kitchenId, dto.date);
  }

  @Get(':id')
  findOne(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.menuPlansService.findOne(kitchenId, id);
  }

  @Post()
  create(@CurrentKitchen() kitchenId: number, @Body() dto: CreateMenuPlanDto) {
    return this.menuPlansService.create(kitchenId, dto);
  }

  @Post(':id/duplicate')
  duplicate(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DuplicateMenuPlanDto,
  ) {
    return this.menuPlansService.duplicate(kitchenId, id, dto);
  }

  @Patch(':id/servings')
  scaleServings(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ScaleMenuPlanServingsDto,
  ) {
    return this.menuPlansService.scaleServings(kitchenId, id, dto);
  }

  @Patch(':id')
  update(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMenuPlanDto,
  ) {
    return this.menuPlansService.update(kitchenId, id, dto);
  }

  @Delete(':id')
  delete(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.menuPlansService.delete(kitchenId, id);
  }

  @Post(':id/item')
  addItem(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddMenuPlanItemDto,
  ) {
    return this.menuPlansService.addMenuItem(kitchenId, id, dto);
  }

  @Patch(':id/item/:itemId')
  updateItem(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: UpdateMenuPlanItemDto,
  ) {
    return this.menuPlansService.updateMenuItem(kitchenId, id, itemId, dto);
  }

  @Delete(':id/item/:itemId')
  deleteItem(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
  ) {
    return this.menuPlansService.deleteMenuItem(kitchenId, id, itemId);
  }
}
