import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateTripDto } from '@/trips/dto/create-trip.dto';
import { UpdateTripDto } from '@/trips/dto/update-trip.dto';
import { scaleServings } from '@/menu-plans/scale-servings';
import {
  asUtcDate,
  dateOnly,
  dayPlanName,
  tripDates,
  tripEndDate,
} from '@/trips/trip-dates';

const tripInclude = {
  plans: {
    include: {
      items: {
        include: {
          recipe: {
            select: {
              id: true,
              name: true,
              ingredients: {
                select: {
                  grossWeightG: true,
                  ingredient: { select: { name: true } },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { date: 'asc' as const },
  },
} as const;

@Injectable()
export class TripsService {
  constructor(private readonly prismaService: PrismaService) {}

  findAll(kitchenId: number) {
    return this.prismaService.trip.findMany({
      where: { kitchenId },
      include: tripInclude,
      orderBy: [{ startDate: 'desc' }, { id: 'desc' }],
    });
  }

  async findOne(kitchenId: number, id: number) {
    const trip = await this.prismaService.trip.findFirst({
      where: { id, kitchenId },
      include: tripInclude,
    });

    if (!trip) {
      throw new NotFoundException(`Trip with id ${id} not found`);
    }

    return trip;
  }

  async create(kitchenId: number, dto: CreateTripDto) {
    const dates = tripDates(dto.startDate, dto.days);
    const endDate = tripEndDate(dto.startDate, dto.days);

    const created = await this.prismaService.$transaction(async (tx) => {
      const trip = await tx.trip.create({
        data: {
          kitchenId,
          name: dto.name,
          startDate: asUtcDate(dto.startDate),
          endDate: asUtcDate(endDate),
          servings: dto.servings,
        },
      });

      await tx.menuPlan.createMany({
        data: dates.map((date) => ({
          kitchenId,
          tripId: trip.id,
          name: dayPlanName(dto.name, date),
          date: asUtcDate(date),
          defaultServings: dto.servings,
        })),
      });

      return trip;
    });

    return this.findOne(kitchenId, created.id);
  }

  async update(kitchenId: number, id: number, dto: UpdateTripDto) {
    const trip = await this.findOne(kitchenId, id);
    const nextServings = dto.servings ?? trip.servings;
    const factor = trip.servings > 0 ? nextServings / trip.servings : 1;
    const renamed = Boolean(dto.name && dto.name !== trip.name);

    await this.prismaService.$transaction(async (tx) => {
      await tx.trip.update({
        where: { id },
        data: {
          ...(dto.name ? { name: dto.name } : {}),
          ...(dto.servings ? { servings: dto.servings } : {}),
        },
      });

      for (const plan of trip.plans) {
        await tx.menuPlan.update({
          where: { id: plan.id },
          data: {
            ...(renamed && dto.name ? { name: dayPlanName(dto.name, dateOnly(plan.date)) } : {}),
            ...(dto.servings ? { defaultServings: nextServings } : {}),
          },
        });

        if (dto.servings && factor !== 1) {
          for (const item of plan.items) {
            await tx.menuPlanItem.update({
              where: { id: item.id },
              data: { servings: scaleServings(item.servings, factor) },
            });
          }
        }
      }
    });

    return this.findOne(kitchenId, id);
  }

  async delete(kitchenId: number, id: number) {
    const trip = await this.findOne(kitchenId, id);
    const planIds = trip.plans.map((plan) => plan.id);

    await this.prismaService.$transaction([
      this.prismaService.menuPlan.deleteMany({
        where: { kitchenId, id: { in: planIds } },
      }),
      this.prismaService.shoppingCheck.deleteMany({
        where: { kitchenId, scope: `trip:${id}` },
      }),
      this.prismaService.trip.delete({ where: { id } }),
    ]);

    return { id };
  }
}
