import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateNoteDto) {
    return this.prisma.note.create({
      data: {
        title: dto.title,
        description: dto.description,
        userId,
      },
    });
  }

 async findAll(
  userId: string,
  page = 1,
  limit = 10,
  search = '',
) {
  const skip = (page - 1) * limit

  const where = {
    userId,
    deletedAt: null,
    ...(search
      ? {
          OR: [
            {
              title: {
                contains: search,
                mode: 'insensitive' as const,
              },
            },
            {
              description: {
                contains: search,
                mode: 'insensitive' as const,
              },
            },
          ],
        }
      : {}),
  }

  const notes = await this.prisma.note.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  })

  const total = await this.prisma.note.count({
    where,
  })

  return {
    data: notes,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  }
}

async findOne(
  id: string,
  userId: string,
) {
  const note = await this.prisma.note.findFirst({
    where: {
      id,
      userId,
      deletedAt: null,
    },
  });

  if (!note) {
    throw new NotFoundException('Note not found');
  }

  return note;
}

async update(
  id: string,
  userId: string,
  dto: UpdateNoteDto,
) {
  await this.findOne(id, userId);

  return this.prisma.note.update({
    where: {
      id,
    },
    data: dto,
  });
}


async remove(
  id: string,
  userId: string,
) {
  await this.findOne(id, userId);

  await this.prisma.note.update({
    where: {
      id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  return {
    message: 'Note deleted successfully',
  };
}


}