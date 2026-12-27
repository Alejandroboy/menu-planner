import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CurrentKitchen } from '@/auth/current-kitchen';
import { TripsService } from '@/trips/trips.service';
import { CreateTripDto } from '@/trips/dto/create-trip.dto';
import { UpdateTripDto } from '@/trips/dto/update-trip.dto';

@ApiTags('trips')
@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Get()
  findAll(@CurrentKitchen() kitchenId: number) {
    return this.tripsService.findAll(kitchenId);
  }

  @Get(':id')
  findOne(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.tripsService.findOne(kitchenId, id);
  }

  @Post()
  create(@CurrentKitchen() kitchenId: number, @Body() dto: CreateTripDto) {
    return this.tripsService.create(kitchenId, dto);
  }

  @Patch(':id')
  update(
    @CurrentKitchen() kitchenId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTripDto,
  ) {
    return this.tripsService.update(kitchenId, id, dto);
  }

  @Delete(':id')
  delete(@CurrentKitchen() kitchenId: number, @Param('id', ParseIntPipe) id: number) {
    return this.tripsService.delete(kitchenId, id);
  }
}
