import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { ClockInDto } from './dto/clock-in.dto';
import { ClockOutDto } from './dto/clock-out.dto';

@Injectable()
export class TimetrackService {
  constructor(private prisma: PrismaService) {}

  async clockIn(userId: string, clockInDto: ClockInDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
    });

    if (!employee) {
      throw new NotFoundException('Employee profile not found');
    }

    // Check if already clocked in
    const activeEntry = await this.prisma.timeEntry.findFirst({
      where: {
        employeeId: employee.id,
        clockOut: null,
      },
    });

    if (activeEntry) {
      throw new BadRequestException('You are already clocked in');
    }

    // Verify geolocation if site is provided
    if (clockInDto.siteId && clockInDto.locationLat && clockInDto.locationLng) {
      const site = await this.prisma.site.findUnique({
        where: { id: clockInDto.siteId },
      });

      if (site && site.locationLat && site.locationLng && site.radius) {
        const distance = this.calculateDistance(
          clockInDto.locationLat,
          clockInDto.locationLng,
          site.locationLat,
          site.locationLng,
        );

        if (distance > site.radius) {
          throw new BadRequestException(
            `You must be within ${site.radius}m of the site to clock in`,
          );
        }
      }
    }

    return this.prisma.timeEntry.create({
      data: {
        employeeId: employee.id,
        shiftId: clockInDto.shiftId,
        siteId: clockInDto.siteId,
        clockIn: new Date(),
        locationLat: clockInDto.locationLat,
        locationLng: clockInDto.locationLng,
        notes: clockInDto.notes,
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        shift: true,
        site: true,
      },
    });
  }

  async clockOut(userId: string, clockOutDto: ClockOutDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
    });

    if (!employee) {
      throw new NotFoundException('Employee profile not found');
    }

    // Find active time entry
    const activeEntry = await this.prisma.timeEntry.findFirst({
      where: {
        employeeId: employee.id,
        clockOut: null,
      },
    });

    if (!activeEntry) {
      throw new BadRequestException('You are not currently clocked in');
    }

    const clockOutTime = new Date();
    const clockInTime = new Date(activeEntry.clockIn);
    const totalHours = (clockOutTime.getTime() - clockInTime.getTime()) / (1000 * 60 * 60);

    return this.prisma.timeEntry.update({
      where: { id: activeEntry.id },
      data: {
        clockOut: clockOutTime,
        totalHours: Math.round(totalHours * 100) / 100, // Round to 2 decimals
        notes: clockOutDto.notes || activeEntry.notes,
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        shift: true,
        site: true,
      },
    });
  }

  async getEntries(filters?: {
    employeeId?: string;
    userId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const where: any = {};

    if (filters?.employeeId) {
      where.employeeId = filters.employeeId;
    }

    if (filters?.userId) {
      const employee = await this.prisma.employee.findUnique({
        where: { userId: filters.userId },
      });
      if (employee) {
        where.employeeId = employee.id;
      }
    }

    if (filters?.startDate || filters?.endDate) {
      where.clockIn = {};
      if (filters.startDate) {
        where.clockIn.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.clockIn.lte = new Date(filters.endDate);
      }
    }

    return this.prisma.timeEntry.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            position: true,
            hourlyRate: true,
          },
        },
        shift: true,
        site: true,
      },
      orderBy: {
        clockIn: 'desc',
      },
    });
  }

  async getMyEntries(userId: string, filters?: { startDate?: string; endDate?: string }) {
    return this.getEntries({
      userId,
      ...filters,
    });
  }

  async getEntry(id: string) {
    const entry = await this.prisma.timeEntry.findUnique({
      where: { id },
      include: {
        employee: true,
        shift: true,
        site: true,
      },
    });

    if (!entry) {
      throw new NotFoundException('Time entry not found');
    }

    return entry;
  }

  async getCurrentStatus(userId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
    });

    if (!employee) {
      throw new NotFoundException('Employee profile not found');
    }

    const activeEntry = await this.prisma.timeEntry.findFirst({
      where: {
        employeeId: employee.id,
        clockOut: null,
      },
      include: {
        shift: true,
        site: true,
      },
    });

    return {
      isClockedIn: !!activeEntry,
      activeEntry: activeEntry || null,
    };
  }

  async updateEntry(id: string, updateData: any) {
    const entry = await this.prisma.timeEntry.findUnique({ where: { id } });
    if (!entry) {
      throw new NotFoundException('Time entry not found');
    }

    // Recalculate total hours if clock times are updated
    let totalHours = updateData.totalHours;
    if (updateData.clockIn || updateData.clockOut) {
      const clockIn = updateData.clockIn ? new Date(updateData.clockIn) : entry.clockIn;
      const clockOut = updateData.clockOut ? new Date(updateData.clockOut) : entry.clockOut;

      if (clockOut) {
        totalHours = (clockOut.getTime() - clockIn.getTime()) / (1000 * 60 * 60);
        totalHours = Math.round(totalHours * 100) / 100;
      }
    }

    return this.prisma.timeEntry.update({
      where: { id },
      data: {
        ...updateData,
        totalHours,
      },
    });
  }

  // Helper function to calculate distance between two coordinates (Haversine formula)
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }
}
