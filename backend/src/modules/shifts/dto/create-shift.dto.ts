import { IsString, IsDateString, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { ShiftStatus } from '@prisma/client';

export class CreateShiftDto {
  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsString()
  siteId: string;

  @IsString()
  position: string;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;

  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;

  @IsOptional()
  @IsEnum(ShiftStatus)
  status?: ShiftStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}
