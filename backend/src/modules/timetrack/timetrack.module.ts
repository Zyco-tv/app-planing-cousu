import { Module } from '@nestjs/common';
import { TimetrackController } from './timetrack.controller';
import { TimetrackService } from './timetrack.service';

@Module({
  controllers: [TimetrackController],
  providers: [TimetrackService],
  exports: [TimetrackService],
})
export class TimetrackModule {}
