import { IsString, IsOptional } from 'class-validator';

export class SendMessageDto {
  @IsOptional()
  @IsString()
  recipientId?: string;

  @IsOptional()
  @IsString()
  groupId?: string;

  @IsString()
  content: string;
}
