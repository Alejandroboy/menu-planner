import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { SuppliersService } from '@/suppliers/suppliers.service';
import { CreateSupplierDto, UpdateSupplierDto } from '@/suppliers/dto/supplier.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  findAll(@CurrentKitchen() kitchenId: number) {
    return this.suppliersService.findAll(kitchenId);
  }

  @Post()
  create(@CurrentKitchen() kitchenId: number, @Body() dto: CreateSupplierDto) {
    return this.suppliersService.create(kitchenId, dto);
  }

  @Patch(':id')
  update(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSupplierDto,
  ) {
    return this.suppliersService.update(kitchenId, id, dto);
  }

  @Delete(':id')
  delete(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.suppliersService.delete(kitchenId, id);
  }
}
