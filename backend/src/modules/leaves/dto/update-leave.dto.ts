import { IsEnum, IsDateString, IsOptional, IsString } from 'class-validator';
import { LeaveType } from '@prisma/client';

export class UpdateLeaveDto {
  @IsOptional()
  @IsEnum(LeaveType)
  type?: LeaveType;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
