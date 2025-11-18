import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { stringify } from 'csv-stringify/sync';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getHoursReport(filters?: {
    employeeId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const where: any = {};

    if (filters?.employeeId) {
      where.employeeId = filters.employeeId;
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

    const entries = await this.prisma.timeEntry.findMany({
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
      },
    });

    // Group by employee
    const grouped = entries.reduce((acc, entry) => {
      const empId = entry.employeeId;
      if (!acc[empId]) {
        acc[empId] = {
          employee: entry.employee,
          totalHours: 0,
          entries: [],
        };
      }
      acc[empId].totalHours += entry.totalHours || 0;
      acc[empId].entries.push(entry);
      return acc;
    }, {});

    return Object.values(grouped);
  }

  async getCostsReport(filters?: {
    employeeId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const hoursReport: any = await this.getHoursReport(filters);

    return hoursReport.map((item: any) => ({
      employee: item.employee,
      totalHours: item.totalHours,
      hourlyRate: item.employee.hourlyRate || 0,
      totalCost: (item.totalHours * (item.employee.hourlyRate || 0)).toFixed(2),
    }));
  }

  async getAbsencesReport(filters?: { startDate?: string; endDate?: string }) {
    const where: any = {
      status: 'APPROVED',
    };

    if (filters?.startDate || filters?.endDate) {
      where.startDate = {};
      if (filters.startDate) {
        where.startDate.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.startDate.lte = new Date(filters.endDate);
      }
    }

    const leaves = await this.prisma.leave.findMany({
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
      },
      orderBy: {
        startDate: 'desc',
      },
    });

    return leaves.map(leave => ({
      employee: `${leave.employee.firstName} ${leave.employee.lastName}`,
      position: leave.employee.position,
      type: leave.type,
      startDate: leave.startDate,
      endDate: leave.endDate,
      days: Math.ceil((leave.endDate.getTime() - leave.startDate.getTime()) / (1000 * 60 * 60 * 24)),
    }));
  }

  async exportReport(
    type: string,
    format: string,
    filters?: { startDate?: string; endDate?: string },
  ) {
    let data: any[];

    switch (type) {
      case 'hours':
        data = await this.getHoursReport(filters);
        break;
      case 'costs':
        data = await this.getCostsReport(filters);
        break;
      case 'absences':
        data = await this.getAbsencesReport(filters);
        break;
      default:
        throw new Error('Invalid report type');
    }

    if (format === 'csv') {
      return this.exportToCSV(data);
    } else if (format === 'xlsx') {
      return this.exportToExcel(data);
    } else {
      return data; // JSON
    }
  }

  private exportToCSV(data: any[]) {
    return stringify(data, {
      header: true,
    });
  }

  private async exportToExcel(data: any[]) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Report');

    if (data.length > 0) {
      // Add headers
      worksheet.columns = Object.keys(data[0]).map(key => ({
        header: key,
        key,
        width: 15,
      }));

      // Add data
      data.forEach(item => worksheet.addRow(item));
    }

    return await workbook.xlsx.writeBuffer();
  }
}
