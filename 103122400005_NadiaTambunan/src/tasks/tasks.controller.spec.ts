import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

describe('TasksController', () => {
  let controller: TasksController;
  const mockTasksService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: mockTasksService,
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate CRUD operations to TasksService', async () => {
    const task = { id: '1', title: 'Test Task' };
    mockTasksService.findAll.mockResolvedValue([task]);
    mockTasksService.findOne.mockResolvedValue(task);
    mockTasksService.create.mockResolvedValue(task);
    mockTasksService.update.mockResolvedValue({ ...task, done: true });
    mockTasksService.remove.mockResolvedValue(undefined);

    expect(await controller.findAll()).toEqual([task]);
    expect(await controller.findOne('1')).toEqual(task);
    expect(await controller.create({ title: 'Test Task' })).toEqual(task);
    expect(await controller.update('1', { done: true })).toEqual({
      ...task,
      done: true,
    });
    await controller.remove('1');
    expect(mockTasksService.remove).toHaveBeenCalledWith('1');
  });
});
