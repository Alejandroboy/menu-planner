import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CatalogService } from '@/catalog/catalog.service';
import { CreateUnitDto, UpdateUnitDto } from '@/catalog/dto/unit.dto';
import {
  CreateProcessingTypeDto,
  UpdateProcessingTypeDto,
} from '@/catalog/dto/processing-type.dto';

@ApiTags('catalog')
@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('units')
  findUnits() {
    return this.catalogService.findUnits();
  }

  @Post('units')
  createUnit(@Body() dto: CreateUnitDto) {
    return this.catalogService.createUnit(dto);
  }

  @Patch('units/:id')
  updateUnit(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUnitDto) {
    return this.catalogService.updateUnit(id, dto);
  }

  @Delete('units/:id')
  deleteUnit(@Param('id', ParseIntPipe) id: number) {
    return this.catalogService.deleteUnit(id);
  }

  @Get('processing-types')
  findProcessingTypes() {
    return this.catalogService.findProcessingTypes();
  }

  @Post('processing-types')
  createProcessingType(@Body() dto: CreateProcessingTypeDto) {
    return this.catalogService.createProcessingType(dto);
  }

  @Patch('processing-types/:id')
  updateProcessingType(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProcessingTypeDto,
  ) {
    return this.catalogService.updateProcessingType(id, dto);
  }

  @Delete('processing-types/:id')
  deleteProcessingType(@Param('id', ParseIntPipe) id: number) {
    return this.catalogService.deleteProcessingType(id);
  }
}
