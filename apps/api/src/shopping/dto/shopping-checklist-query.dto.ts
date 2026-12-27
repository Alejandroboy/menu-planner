import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class ShoppingChecklistQueryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @Matches(/^(week:\d{4}-\d{2}-\d{2}:\d{4}-\d{2}-\d{2}|plan:\d+|plans:\d+(,\d+)*|trip:\d+)$/)
  scope: string;
}
