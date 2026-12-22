import { Module } from '@nestjs/common';
import { BackupController } from '@/backup/backup.controller';
import { BackupService } from '@/backup/backup.service';
import { SettingsModule } from '@/settings/settings.module';

@Module({
  imports: [SettingsModule],
  controllers: [BackupController],
  providers: [BackupService],
})
export class BackupModule {}
