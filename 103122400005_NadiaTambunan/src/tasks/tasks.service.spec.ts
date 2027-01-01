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

  it('should create a task with default priority and null optional fields', async () => {
    const now = new Date();
    const createdTask = {
      id: 'task-1',
      title: 'Belajar Prisma ORM',
      description: null,
      dueDate: null,
      priority: 'medium' as const,
      done: false,
      createdAt: now,
      updatedAt: now,
    };

    mockPrisma.task.create.mockResolvedValue(createdTask);

    const result = await service.create({ title: 'Belajar Prisma ORM' });

    expect(mockPrisma.task.create).toHaveBeenCalledWith({
      data: {
        title: 'Belajar Prisma ORM',
        description: null,
        dueDate: null,
        priority: 'medium',
      },
    });
    expect(result).toEqual(createdTask);
  });

  it('should create, read, update, and delete tasks', async () => {
    const dueDateIso = '2026-12-30T10:00:00.000Z';
    const now = new Date();
    const task = {
      id: 'task-2',
      title: 'Mengerjakan Tugas 7 PPW',
      description: 'Integrasi NestJS dengan Prisma',
      dueDate: new Date(dueDateIso),
      priority: 'high' as const,
      done: false,
      createdAt: now,
      updatedAt: now,
    };

    mockPrisma.task.create.mockResolvedValue(task);
    mockPrisma.task.findMany.mockResolvedValue([task]);
    mockPrisma.task.findUnique.mockResolvedValue(task);
    mockPrisma.task.update.mockResolvedValue({ ...task, done: true });
    mockPrisma.task.delete.mockResolvedValue(task);

    await service.create({
      title: task.title,
      description: task.description,
      dueDate: dueDateIso,
      priority: 'high',
    });

    expect(mockPrisma.task.create).toHaveBeenCalledWith({
      data: {
        title: task.title,
        description: task.description,
        dueDate: new Date(dueDateIso),
        priority: 'high',
      },
    });

    const all = await service.findAll();
    expect(mockPrisma.task.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
    });
    expect(all).toHaveLength(1);

    const found = await service.findOne('task-2');
    expect(found).toEqual(task);

    const updated = await service.update('task-2', { done: true });
    expect(mockPrisma.task.update).toHaveBeenCalledWith({
      where: { id: 'task-2' },
      data: { done: true },
    });
    expect(updated.done).toBe(true);

    await service.remove('task-2');
    expect(mockPrisma.task.delete).toHaveBeenCalledWith({
      where: { id: 'task-2' },
    });
  });

  it('should convert dueDate string to Date on update', async () => {
    const newDueDate = '2027-01-05T08:00:00.000Z';
    const updatedTask = {
      id: 'task-3',
      title: 'Update deadline',
      description: null,
      dueDate: new Date(newDueDate),
      priority: 'low' as const,
      done: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockPrisma.task.update.mockResolvedValue(updatedTask);

    await service.update('task-3', { dueDate: newDueDate });

    expect(mockPrisma.task.update).toHaveBeenCalledWith({
      where: { id: 'task-3' },
      data: { dueDate: new Date(newDueDate) },
    });
  });

  it('should throw NotFoundException when task does not exist', async () => {
    mockPrisma.task.findUnique.mockResolvedValue(null);
    await expect(service.findOne('tidak-ada')).rejects.toThrow(
      NotFoundException,
    );

    const p2025 = new Prisma.PrismaClientKnownRequestError('Record not found', {
      code: 'P2025',
      clientVersion: '6.19.3',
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
