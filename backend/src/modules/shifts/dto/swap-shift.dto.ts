import { IsString, IsOptional } from 'class-validator';

export class SwapShiftDto {
  @IsString()
  toEmployeeId: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
