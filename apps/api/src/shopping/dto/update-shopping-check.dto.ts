import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class UpdateShoppingCheckDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @Matches(/^(week:\d{4}-\d{2}-\d{2}:\d{4}-\d{2}-\d{2}|plan:\d+|plans:\d+(,\d+)*|trip:\d+)$/)
  scope: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsBoolean()
  checked: boolean;
}
