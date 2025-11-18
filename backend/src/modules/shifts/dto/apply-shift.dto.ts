import { IsOptional, IsString } from 'class-validator';

export class ApplyShiftDto {
  @IsOptional()
  @IsString()
  message?: string;
}
