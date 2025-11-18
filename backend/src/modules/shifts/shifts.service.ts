import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateShiftDto } from './dto/create-shift.dto';
import { UpdateShiftDto } from './dto/update-shift.dto';
import { ApplyShiftDto } from './dto/apply-shift.dto';
import { SwapShiftDto } from './dto/swap-shift.dto';

@Injectable()
export class ShiftsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: {
    employeeId?: string;
    siteId?: string;
    startDate?: string;
    endDate?: string;
    isOpen?: boolean;
  }) {
    const where: any = {};

    if (filters?.employeeId) {
      where.employeeId = filters.employeeId;
    }

    if (filters?.siteId) {
      where.siteId = filters.siteId;
    }

    if (filters?.startDate || filters?.endDate) {
      where.startTime = {};
      if (filters.startDate) {
        where.startTime.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.startTime.lte = new Date(filters.endDate);
      }
    }

    if (filters?.isOpen !== undefined) {
      where.isOpen = filters.isOpen;
    }

    return this.prisma.shift.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            position: true,
          },
        },
        site: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        applications: {
          include: {
            employee: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }

  async getMyShifts(userId: string, filters?: { startDate?: string; endDate?: string }) {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
    });

    if (!employee) {
      throw new NotFoundException('Employee profile not found');
    }

    return this.findAll({
      employeeId: employee.id,
      ...filters,
    });
  }

  async findOne(id: string) {
    const shift = await this.prisma.shift.findUnique({
      where: { id },
      include: {
        employee: true,
        site: true,
        swaps: {
          include: {
            fromEmployee: true,
            toEmployee: true,
          },
        },
        applications: {
          include: {
            employee: true,
          },
        },
      },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    return shift;
  }

  async create(createShiftDto: CreateShiftDto, createdBy: string) {
    return this.prisma.shift.create({
      data: {
        ...createShiftDto,
        createdBy,
      },
      include: {
        employee: true,
        site: true,
      },
    });
  }

  async update(id: string, updateShiftDto: UpdateShiftDto) {
    const shift = await this.prisma.shift.findUnique({ where: { id } });
    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    return this.prisma.shift.update({
      where: { id },
      data: updateShiftDto,
      include: {
        employee: true,
        site: true,
      },
    });
  }

  async remove(id: string) {
    const shift = await this.prisma.shift.findUnique({ where: { id } });
    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    await this.prisma.shift.delete({ where: { id } });
    return { message: 'Shift deleted successfully' };
  }

  async applyToShift(shiftId: string, userId: string, applyShiftDto: ApplyShiftDto) {
    const shift = await this.prisma.shift.findUnique({ where: { id: shiftId } });
    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    if (!shift.isOpen) {
      throw new BadRequestException('This shift is not open for applications');
    }

    const employee = await this.prisma.employee.findUnique({ where: { userId } });
    if (!employee) {
      throw new NotFoundException('Employee profile not found');
    }

    // Check if already applied
    const existingApplication = await this.prisma.shiftApplication.findUnique({
      where: {
        shiftId_employeeId: {
          shiftId,
          employeeId: employee.id,
        },
      },
    });

    if (existingApplication) {
      throw new BadRequestException('You have already applied to this shift');
    }

    return this.prisma.shiftApplication.create({
      data: {
        shiftId,
        employeeId: employee.id,
        message: applyShiftDto.message,
      },
      include: {
        shift: true,
        employee: true,
      },
    });
  }

  async requestSwap(shiftId: string, userId: string, swapShiftDto: SwapShiftDto) {
    const shift = await this.prisma.shift.findUnique({
      where: { id: shiftId },
      include: { employee: true },
    });

    if (!shift) {
      throw new NotFoundException('Shift not found');
    }

    const fromEmployee = await this.prisma.employee.findUnique({ where: { userId } });
    if (!fromEmployee) {
      throw new NotFoundException('Employee profile not found');
    }

    if (shift.employeeId !== fromEmployee.id) {
      throw new BadRequestException('You can only request swap for your own shifts');
    }

    return this.prisma.shiftSwap.create({
      data: {
        shiftId,
        fromEmployeeId: fromEmployee.id,
        toEmployeeId: swapShiftDto.toEmployeeId,
        reason: swapShiftDto.reason,
      },
      include: {
        shift: true,
        fromEmployee: true,
        toEmployee: true,
      },
    });
  }

  async approveSwap(swapId: string) {
    const swap = await this.prisma.shiftSwap.findUnique({
      where: { id: swapId },
      include: { shift: true },
    });

    if (!swap) {
      throw new NotFoundException('Swap request not found');
    }

    // Update shift and swap in a transaction
    return this.prisma.$transaction(async (prisma) => {
      await prisma.shift.update({
        where: { id: swap.shiftId },
        data: { employeeId: swap.toEmployeeId },
      });

      return prisma.shiftSwap.update({
        where: { id: swapId },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
        },
        include: {
          shift: true,
          fromEmployee: true,
          toEmployee: true,
        },
      });
    });
  }

  async rejectSwap(swapId: string) {
    const swap = await this.prisma.shiftSwap.findUnique({ where: { id: swapId } });
    if (!swap) {
      throw new NotFoundException('Swap request not found');
    }

    return this.prisma.shiftSwap.update({
      where: { id: swapId },
      data: {
        status: 'REJECTED',
        reviewedAt: new Date(),
      },
    });
  }

  async getPendingApplications() {
    return this.prisma.shiftApplication.findMany({
      where: { status: 'PENDING' },
      include: {
        shift: {
          include: {
            site: true,
          },
        },
        employee: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async approveApplication(applicationId: string) {
    const application = await this.prisma.shiftApplication.findUnique({
      where: { id: applicationId },
      include: { shift: true },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    // Assign employee to shift and update application
    return this.prisma.$transaction(async (prisma) => {
      await prisma.shift.update({
        where: { id: application.shiftId },
        data: {
          employeeId: application.employeeId,
          isOpen: false,
        },
      });

      return prisma.shiftApplication.update({
        where: { id: applicationId },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
        },
      });
    });
  }
}
