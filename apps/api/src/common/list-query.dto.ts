import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class ListQueryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  offset?: number;

  @IsOptional()
  @IsIn(['true', 'false', 'all'])
  archived?: 'true' | 'false' | 'all';
}

export function wantsPage(query: ListQueryDto) {
  return typeof query.limit === 'number';
}

export function nameContains(q?: string) {
  return q ? { name: { contains: q, mode: 'insensitive' as const } } : {};
}

export function pageResult<T>(items: T[], total: number, query: ListQueryDto) {
  return {
    items,
    total,
    limit: query.limit ?? items.length,
    offset: query.offset ?? 0,
  };
}
