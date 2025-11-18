import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { SendMessageDto } from './dto/send-message.dto';
import { CreateGroupDto } from './dto/create-group.dto';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Get()
  getMessages(@Request() req, @Query('groupId') groupId?: string) {
    return this.messagingService.getMessages(req.user.userId, groupId);
  }

  @Post()
  sendMessage(@Body() sendMessageDto: SendMessageDto, @Request() req) {
    return this.messagingService.sendMessage(req.user.userId, sendMessageDto);
  }

  @Get('groups')
  getGroups(@Request() req) {
    return this.messagingService.getUserGroups(req.user.userId);
  }

  @Post('groups')
  createGroup(@Body() createGroupDto: CreateGroupDto, @Request() req) {
    return this.messagingService.createGroup(createGroupDto, req.user.userId);
  }

  @Get('notifications')
  getNotifications(@Request() req) {
    return this.messagingService.getNotifications(req.user.userId);
  }

  @Post('notifications/:id/read')
  markAsRead(@Request() req, @Query('id') id: string) {
    return this.messagingService.markNotificationAsRead(id);
  }
}
