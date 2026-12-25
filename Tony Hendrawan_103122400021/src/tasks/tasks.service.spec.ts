import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  let service: TasksService;
  const mockPrisma = {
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
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create, find, update, and remove a task', async () => {
    const now = new Date();
    const createdTask = {
      id: 'uuid-1',
      title: 'Belajar NestJS',
      description: null,
      dueDate: null,
      priority: 'high' as const,
      done: false,
      createdAt: now,
      updatedAt: now,
    };

    mockPrisma.task.create.mockResolvedValue(createdTask);
    mockPrisma.task.findMany.mockResolvedValue([createdTask]);
    mockPrisma.task.findUnique.mockResolvedValue(createdTask);
    mockPrisma.task.update.mockResolvedValue({ ...createdTask, done: true });
    mockPrisma.task.delete.mockResolvedValue(createdTask);

    const created = await service.create({
      title: 'Belajar NestJS',
      priority: 'high',
    });

    expect(mockPrisma.task.create).toHaveBeenCalledWith({
      data: {
        title: 'Belajar NestJS',
        description: null,
        dueDate: null,
        priority: 'high',
      },
    });
    expect(created).toEqual(createdTask);

    const all = await service.findAll();
    expect(mockPrisma.task.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
    });
    expect(all).toHaveLength(1);

    const found = await service.findOne('uuid-1');
    expect(found).toEqual(createdTask);

    const updated = await service.update('uuid-1', { done: true });
    expect(updated.done).toBe(true);

    await service.remove('uuid-1');
    expect(mockPrisma.task.delete).toHaveBeenCalledWith({
      where: { id: 'uuid-1' },
    });
  });

  it('should throw NotFoundException when task is not found', async () => {
    mockPrisma.task.findUnique.mockResolvedValue(null);
    await expect(service.findOne('tidak-ada')).rejects.toThrow(
      NotFoundException,
    );

    const p2025 = new Prisma.PrismaClientKnownRequestError('Not found', {
      code: 'P2025',
      clientVersion: '6.0.0',
    });
    mockPrisma.task.update.mockRejectedValue(p2025);
    await expect(service.update('tidak-ada', { done: true })).rejects.toThrow(
      NotFoundException,
    );

    mockPrisma.task.delete.mockRejectedValue(p2025);
    await expect(service.remove('tidak-ada')).rejects.toThrow(
      NotFoundException,
    );
  });
});
