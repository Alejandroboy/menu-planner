import { IsIn, IsObject, IsOptional } from 'class-validator';

export class ImportBackupDto {
  @IsObject()
  backup: Record<string, unknown>;

  @IsOptional()
  @IsIn(['merge', 'replace'])
  mode?: 'merge' | 'replace';
}
