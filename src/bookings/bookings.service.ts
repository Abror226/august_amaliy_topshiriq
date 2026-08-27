import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, Role } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, roomId: number, checkIn: string, checkOut: string) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (start >= end) {
      throw new BadRequestException('tak tak check');
    }

    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
    });

    if (!room || !room.isActive) {
      throw new NotFoundException('Room not found or inactive');
    }

    const existingBooking = await this.prisma.booking.findFirst({
      where: {
        roomId,
        status: {
          in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        },
        checkIn: {
          lt: end,
        },
        checkOut: {
          gt: start,
        },
      },
    });

    if (existingBooking) {
      throw new BadRequestException('mashu togri lekin yaxshi ish');
    }

    return this.prisma.booking.create({
      data: {
        userId,
        roomId,
        checkIn: start,
        checkOut: end,
        status: BookingStatus.PENDING,
      },
      include: {
        room: true,
      },
    });
  }

  async findAll(userId: number, role: Role) {
    if (role === Role.ADMIN) {
      return this.prisma.booking.findMany({
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          room: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    }

    return this.prisma.booking.findMany({
      where: {
        userId,
      },
      include: {
        room: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateStatus(id: number, status: BookingStatus) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException('notogri topilmadi togri kiritda axir');
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status,
      },
      include: {
        room: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }
}
