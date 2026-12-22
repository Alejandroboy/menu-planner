import { Body, Controller, Get, Post } from '@nestjs/common';
import { BackupService } from '@/backup/backup.service';
import { ImportBackupDto } from '@/backup/dto/import-backup.dto';

@Controller('backup')
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Get()
  exportCatalog() {
    return this.backupService.exportCatalog();
  }

  @Post()
  importCatalog(@Body() dto: ImportBackupDto) {
    return this.backupService.importCatalog(dto.backup, dto.mode ?? 'merge');
  }
}
