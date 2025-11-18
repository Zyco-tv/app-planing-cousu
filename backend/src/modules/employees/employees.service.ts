import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: { position?: string; skills?: string }) {
    const where: any = {};

    if (filters?.position) {
      where.position = {
        contains: filters.position,
        mode: 'insensitive',
      };
    }

    if (filters?.skills) {
      where.skills = {
        has: filters.skills,
      };
    }

    return this.prisma.employee.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
      orderBy: {
        lastName: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
        shifts: {
          take: 10,
          orderBy: {
            startTime: 'desc',
          },
        },
        leaves: {
          take: 10,
          orderBy: {
            startDate: 'desc',
          },
        },
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  async create(createEmployeeDto: CreateEmployeeDto) {
    // Check if user with email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createEmployeeDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(createEmployeeDto.password, 10);

    // Create user and employee in a transaction
    const employee = await this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          email: createEmployeeDto.email,
          passwordHash,
          role: createEmployeeDto.role || 'EMPLOYEE',
        },
      });

      return prisma.employee.create({
        data: {
          userId: user.id,
          firstName: createEmployeeDto.firstName,
          lastName: createEmployeeDto.lastName,
          position: createEmployeeDto.position,
          skills: createEmployeeDto.skills || [],
          hourlyRate: createEmployeeDto.hourlyRate,
          phoneNumber: createEmployeeDto.phoneNumber,
          address: createEmployeeDto.address,
          availabilityHours: createEmployeeDto.availabilityHours,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
              isActive: true,
            },
          },
        },
      });
    });

    return employee;
  }

  async update(id: string, updateEmployeeDto: UpdateEmployeeDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return this.prisma.employee.update({
      where: { id },
      data: {
        ...updateEmployeeDto,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Delete user (will cascade delete employee)
    await this.prisma.user.delete({
      where: { id: employee.userId },
    });

    return { message: 'Employee deleted successfully' };
  }

  async getAvailability(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        availabilityHours: true,
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  async updateAvailability(id: string, availabilityData: any) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return this.prisma.employee.update({
      where: { id },
      data: {
        availabilityHours: availabilityData,
      },
    });
  }
}
