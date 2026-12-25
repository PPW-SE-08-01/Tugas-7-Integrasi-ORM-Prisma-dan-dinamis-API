// Watermark: NIM: 103122400018 | Nama: Muhammad Rasyid Ridho
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Task } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryTaskDto = {}): Promise<Task[]> {
    const where: Prisma.TaskWhereInput = {};

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.priority) {
      where.priority = query.priority;
    }

    if (typeof query.done === 'boolean') {
      where.done = query.done;
    }

    const orderBy: Prisma.TaskOrderByWithRelationInput = {
      [query.sortBy ?? 'createdAt']: query.order ?? 'desc',
    };

    return this.prisma.task.findMany({ where, orderBy });
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException(`Task dengan ID "${id}" tidak ditemukan`);
    }
    return task;
  }

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    return this.prisma.task.create({
      data: {
        title: createTaskDto.title,
        description: createTaskDto.description,
        dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : null,
        priority: createTaskDto.priority ?? 'medium',
      },
    });
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    await this.findOne(id);
    return this.prisma.task.update({
      where: { id },
      data: {
        ...updateTaskDto,
        ...(updateTaskDto.dueDate !== undefined
          ? { dueDate: updateTaskDto.dueDate ? new Date(updateTaskDto.dueDate) : null }
          : {}),
      },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.task.delete({ where: { id } });
  }
}
