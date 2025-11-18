import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { SendMessageDto } from './dto/send-message.dto';
import { CreateGroupDto } from './dto/create-group.dto';

@Injectable()
export class MessagingService {
  constructor(private prisma: PrismaService) {}

  async getMessages(userId: string, groupId?: string) {
    const where: any = groupId
      ? { groupId }
      : {
          OR: [
            { senderId: userId },
            { recipientId: userId },
          ],
        };

    return this.prisma.message.findMany({
      where,
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            employee: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        group: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async sendMessage(senderId: string, sendMessageDto: SendMessageDto) {
    return this.prisma.message.create({
      data: {
        senderId,
        recipientId: sendMessageDto.recipientId,
        groupId: sendMessageDto.groupId,
        content: sendMessageDto.content,
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            employee: true,
          },
        },
      },
    });
  }

  async getUserGroups(userId: string) {
    return this.prisma.group.findMany({
      where: {
        memberIds: {
          has: userId,
        },
      },
    });
  }

  async createGroup(createGroupDto: CreateGroupDto, creatorId: string) {
    return this.prisma.group.create({
      data: {
        name: createGroupDto.name,
        description: createGroupDto.description,
        memberIds: [...createGroupDto.memberIds, creatorId],
      },
    });
  }

  async getNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });
  }

  async markNotificationAsRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { read: true },
    });
  }

  async createNotification(userId: string, type: string, title: string, message: string, metadata?: any) {
    return this.prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        metadata,
      },
    });
  }
}
