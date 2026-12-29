import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  let service: TasksService;
  const prismaMock = {
    task: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('builds dynamic where filter on findAll', async () => {
    prismaMock.task.findMany.mockResolvedValue([]);
    await service.findAll({
      priority: 'high',
      done: false,
      search: 'Prisma',
    });

    expect(prismaMock.task.findMany).toHaveBeenCalledWith({
      where: {
        priority: 'high',
        done: false,
        OR: [
          { title: { contains: 'Prisma', mode: 'insensitive' } },
          { description: { contains: 'Prisma', mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('returns all tasks with empty where when no query given', async () => {
    prismaMock.task.findMany.mockResolvedValue([]);
    await service.findAll({});
    expect(prismaMock.task.findMany).toHaveBeenCalledWith({
      where: {},
      orderBy: { createdAt: 'desc' },
    });
  });

  it('throws NotFoundException when findOne returns null', async () => {
    prismaMock.task.findUnique.mockResolvedValue(null);
    await expect(service.findOne('tidak-ada')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('creates a task with defaults and Date conversion', async () => {
    const dueIso = '2026-12-31T17:00:00.000Z';
    prismaMock.task.create.mockResolvedValue({
      id: 'uuid-1',
      title: 'Belajar Prisma',
      description: null,
      dueDate: new Date(dueIso),
      priority: 'medium',
      done: false,
    });

    await service.create({ title: 'Belajar Prisma', dueDate: dueIso });
    expect(prismaMock.task.create).toHaveBeenCalledWith({
      data: {
        title: 'Belajar Prisma',
        description: null,
        dueDate: new Date(dueIso),
        priority: 'medium',
      },
    });
  });

  it('maps P2025 error to NotFoundException on update and remove', async () => {
    const p2025 = new Prisma.PrismaClientKnownRequestError(
      'Record not found',
      { code: 'P2025', clientVersion: '7.10.1' },
    );

    prismaMock.task.update.mockRejectedValue(p2025);
    await expect(service.update('tidak-ada', { done: true })).rejects.toThrow(
      NotFoundException,
    );

    prismaMock.task.delete.mockRejectedValue(p2025);
    await expect(service.remove('tidak-ada')).rejects.toThrow(
      NotFoundException,
    );
  });
});
