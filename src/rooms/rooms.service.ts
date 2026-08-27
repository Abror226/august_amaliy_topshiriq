import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.room.findMany({
      orderBy: {
        id: 'asc',
      },
    });
  }

  async create(data: {
    number: string;
    type: string;
    price: number;
  }) {
    return this.prisma.room.create({
      data: {
        number: data.number,
        type: data.type,
        price: data.price,
      },
    });
  }

  async update(
    id: number,
    data: {
      number?: string;
      type?: string;
      price?: number;
      isActive?: boolean;
    },
  ) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new NotFoundException('Topilmadi');
    }

    return this.prisma.room.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new NotFoundException('Bu ham topilmadi');
    }

    return this.prisma.room.delete({
      where: { id },
    });
  }
}
