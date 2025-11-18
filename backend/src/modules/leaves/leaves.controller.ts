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
import { LeavesService } from './leaves.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { UpdateLeaveDto } from './dto/update-leave.dto';

@Controller('leaves')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeavesController {
  constructor(private readonly leavesService: LeavesService) {}

  @Get()
  findAll(
    @Request() req,
    @Query('employeeId') employeeId?: string,
    @Query('status') status?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const isManagerOrAdmin = [Role.ADMIN, Role.MANAGER].includes(req.user.role);
    return this.leavesService.findAll({
      employeeId: isManagerOrAdmin ? employeeId : undefined,
      userId: !isManagerOrAdmin ? req.user.userId : undefined,
      status,
      startDate,
      endDate,
    });
  }

  @Get('my-leaves')
  getMyLeaves(@Request() req) {
    return this.leavesService.getMyLeaves(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.leavesService.findOne(id);
  }

  @Post()
  create(@Body() createLeaveDto: CreateLeaveDto, @Request() req) {
    return this.leavesService.create(req.user.userId, createLeaveDto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateLeaveDto: UpdateLeaveDto) {
    return this.leavesService.update(id, updateLeaveDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.leavesService.remove(id);
  }

  @Put(':id/approve')
  @Roles(Role.ADMIN, Role.MANAGER)
  approve(@Param('id') id: string, @Request() req) {
    return this.leavesService.approve(id, req.user.userId);
  }

  @Put(':id/reject')
  @Roles(Role.ADMIN, Role.MANAGER)
  reject(@Param('id') id: string, @Request() req) {
    return this.leavesService.reject(id, req.user.userId);
  }

  @Get('pending/list')
  @Roles(Role.ADMIN, Role.MANAGER)
  getPending() {
    return this.leavesService.getPending();
  }
}
