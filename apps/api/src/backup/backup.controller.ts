import { Body, Controller, Get, Post } from '@nestjs/common';
import { BackupService } from '@/backup/backup.service';
import { ImportBackupDto } from '@/backup/dto/import-backup.dto';
import { CurrentKitchen } from '@/auth/current-kitchen';

@Controller('backup')
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Get()
  exportCatalog(@CurrentKitchen() kitchenId: number) {
    return this.backupService.exportCatalog(kitchenId);
  }

  @Post()
  importCatalog(@CurrentKitchen() kitchenId: number, @Body() dto: ImportBackupDto) {
    return this.backupService.importCatalog(kitchenId, dto.backup, dto.mode ?? 'merge');
  }
}
