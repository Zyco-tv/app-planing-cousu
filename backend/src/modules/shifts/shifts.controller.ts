import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ShiftsService } from './shifts.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CreateShiftDto } from './dto/create-shift.dto';
import { UpdateShiftDto } from './dto/update-shift.dto';
import { ApplyShiftDto } from './dto/apply-shift.dto';
import { SwapShiftDto } from './dto/swap-shift.dto';

@Controller('shifts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ShiftsController {
  constructor(private readonly shiftsService: ShiftsService) {}

  @Get()
  findAll(
    @Query('employeeId') employeeId?: string,
    @Query('siteId') siteId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('isOpen') isOpen?: string,
  ) {
    return this.shiftsService.findAll({
      employeeId,
      siteId,
      startDate,
      endDate,
      isOpen: isOpen === 'true',
    });
  }

  @Get('my-shifts')
  getMyShifts(
    @Request() req,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.shiftsService.getMyShifts(req.user.userId, { startDate, endDate });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shiftsService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN, Role.MANAGER)
  create(@Body() createShiftDto: CreateShiftDto, @Request() req) {
    return this.shiftsService.create(createShiftDto, req.user.userId);
  }

  @Put(':id')
  @Roles(Role.ADMIN, Role.MANAGER)
  update(@Param('id') id: string, @Body() updateShiftDto: UpdateShiftDto) {
    return this.shiftsService.update(id, updateShiftDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.MANAGER)
  remove(@Param('id') id: string) {
    return this.shiftsService.remove(id);
  }

  @Post(':id/apply')
  applyToShift(
    @Param('id') id: string,
    @Body() applyShiftDto: ApplyShiftDto,
    @Request() req,
  ) {
    return this.shiftsService.applyToShift(id, req.user.userId, applyShiftDto);
  }

  @Post(':id/swap')
  requestSwap(
    @Param('id') id: string,
    @Body() swapShiftDto: SwapShiftDto,
    @Request() req,
  ) {
    return this.shiftsService.requestSwap(id, req.user.userId, swapShiftDto);
  }

  @Put('swaps/:swapId/approve')
  @Roles(Role.ADMIN, Role.MANAGER)
  approveSwap(@Param('swapId') swapId: string) {
    return this.shiftsService.approveSwap(swapId);
  }

  @Put('swaps/:swapId/reject')
  @Roles(Role.ADMIN, Role.MANAGER)
  rejectSwap(@Param('swapId') swapId: string) {
    return this.shiftsService.rejectSwap(swapId);
  }

  @Get('applications/pending')
  @Roles(Role.ADMIN, Role.MANAGER)
  getPendingApplications() {
    return this.shiftsService.getPendingApplications();
  }

  @Put('applications/:applicationId/approve')
  @Roles(Role.ADMIN, Role.MANAGER)
  approveApplication(@Param('applicationId') applicationId: string) {
    return this.shiftsService.approveApplication(applicationId);
  }
}
