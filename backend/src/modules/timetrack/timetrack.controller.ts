import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TimetrackService } from './timetrack.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ClockInDto } from './dto/clock-in.dto';
import { ClockOutDto } from './dto/clock-out.dto';

@Controller('timetrack')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TimetrackController {
  constructor(private readonly timetrackService: TimetrackService) {}

  @Post('clock-in')
  clockIn(@Body() clockInDto: ClockInDto, @Request() req) {
    return this.timetrackService.clockIn(req.user.userId, clockInDto);
  }

  @Post('clock-out')
  clockOut(@Body() clockOutDto: ClockOutDto, @Request() req) {
    return this.timetrackService.clockOut(req.user.userId, clockOutDto);
  }

  @Get('entries')
  getEntries(
    @Request() req,
    @Query('employeeId') employeeId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    // Managers/Admins can view all entries, employees can only view their own
    const isManagerOrAdmin = [Role.ADMIN, Role.MANAGER].includes(req.user.role);
    const targetEmployeeId = isManagerOrAdmin && employeeId ? employeeId : undefined;
    const targetUserId = isManagerOrAdmin && employeeId ? undefined : req.user.userId;

    return this.timetrackService.getEntries({
      employeeId: targetEmployeeId,
      userId: targetUserId,
      startDate,
      endDate,
    });
  }

  @Get('entries/my')
  getMyEntries(
    @Request() req,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.timetrackService.getMyEntries(req.user.userId, { startDate, endDate });
  }

  @Get('entries/:id')
  getEntry(@Param('id') id: string) {
    return this.timetrackService.getEntry(id);
  }

  @Get('status')
  getCurrentStatus(@Request() req) {
    return this.timetrackService.getCurrentStatus(req.user.userId);
  }

  @Put('entries/:id')
  @Roles(Role.ADMIN, Role.MANAGER)
  updateEntry(@Param('id') id: string, @Body() updateData: any) {
    return this.timetrackService.updateEntry(id, updateData);
  }
}
