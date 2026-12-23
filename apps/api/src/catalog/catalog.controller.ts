import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CatalogService } from '@/catalog/catalog.service';
import { CreateUnitDto, UpdateUnitDto } from '@/catalog/dto/unit.dto';
import {
  CreateProcessingTypeDto,
  UpdateProcessingTypeDto,
} from '@/catalog/dto/processing-type.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@ApiTags('catalog')
@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('units')
  findUnits(@CurrentKitchen() kitchenId: number) {
    return this.catalogService.findUnits(kitchenId);
  }

  @Post('units')
  createUnit(@CurrentKitchen() kitchenId: number, @Body() dto: CreateUnitDto) {
    return this.catalogService.createUnit(kitchenId, dto);
  }

  @Patch('units/:id')
  updateUnit(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUnitDto,
  ) {
    return this.catalogService.updateUnit(kitchenId, id, dto);
  }

  @Delete('units/:id')
  deleteUnit(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.catalogService.deleteUnit(kitchenId, id);
  }

  @Get('processing-types')
  findProcessingTypes(@CurrentKitchen() kitchenId: number) {
    return this.catalogService.findProcessingTypes(kitchenId);
  }

  @Post('processing-types')
  createProcessingType(@CurrentKitchen() kitchenId: number, @Body() dto: CreateProcessingTypeDto) {
    return this.catalogService.createProcessingType(kitchenId, dto);
  }

  @Patch('processing-types/:id')
  updateProcessingType(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProcessingTypeDto,
  ) {
    return this.catalogService.updateProcessingType(kitchenId, id, dto);
  }

  @Delete('processing-types/:id')
  deleteProcessingType(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.catalogService.deleteProcessingType(kitchenId, id);
  }
}
