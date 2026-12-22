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

@ApiTags('menu-plans')
@Controller('menu-plans')
export class MenuPlansController {
  constructor(private readonly menuPlansService: MenuPlansService) {}

  @Get()
  findAll(@Query() query: ListQueryDto) {
    return this.menuPlansService.findAll(query);
  }

  @Post('archive-before')
  archiveBefore(@Body() dto: ArchiveBeforeDto) {
    return this.menuPlansService.archiveBefore(dto.date);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menuPlansService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMenuPlanDto) {
    return this.menuPlansService.create(dto);
  }

  @Post(':id/duplicate')
  duplicate(@Param('id', ParseIntPipe) id: number, @Body() dto: DuplicateMenuPlanDto) {
    return this.menuPlansService.duplicate(id, dto);
  }

  @Patch(':id/servings')
  scaleServings(@Param('id', ParseIntPipe) id: number, @Body() dto: ScaleMenuPlanServingsDto) {
    return this.menuPlansService.scaleServings(id, dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuPlanDto) {
    return this.menuPlansService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.menuPlansService.delete(id);
  }

  @Post(':id/item')
  addItem(@Param('id', ParseIntPipe) id: number, @Body() dto: AddMenuPlanItemDto) {
    return this.menuPlansService.addMenuItem(id, dto);
  }

  @Patch(':id/item/:itemId')
  updateItem(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: UpdateMenuPlanItemDto,
  ) {
    return this.menuPlansService.updateMenuItem(id, itemId, dto);
  }

  @Delete(':id/item/:itemId')
  deleteItem(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
  ) {
    return this.menuPlansService.deleteMenuItem(id, itemId);
  }
}
