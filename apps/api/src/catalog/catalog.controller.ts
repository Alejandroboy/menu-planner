import { ApiTags } from '@nestjs/swagger';
import { Controller, Get } from '@nestjs/common';
import { CatalogService } from '@/catalog/catalog.service';

@ApiTags('catalog')
@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('units')
  findUnits() {
    return this.catalogService.findUnits();
  }

  @Get('processing-types')
  findProcessingTypes() {
    return this.catalogService.findProcessingTypes();
  }
}
