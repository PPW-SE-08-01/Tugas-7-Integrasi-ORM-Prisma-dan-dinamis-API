import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

describe('TasksController', () => {
  let controller: TasksController;
  const serviceMock = {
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
      providers: [{ provide: TasksService, useValue: serviceMock }],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates CRUD and query filtering to TasksService', async () => {
    serviceMock.findAll.mockResolvedValue([]);
    await controller.findAll({ priority: 'high', done: false });
    expect(serviceMock.findAll).toHaveBeenCalledWith({
      priority: 'high',
      done: false,
    });

    serviceMock.create.mockResolvedValue({ id: 'uuid-1', title: 'Test' });
    await controller.create({ title: 'Test' });
    expect(serviceMock.create).toHaveBeenCalledWith({ title: 'Test' });

    serviceMock.findOne.mockResolvedValue({ id: 'uuid-1', title: 'Test' });
    await controller.findOne('uuid-1');
    expect(serviceMock.findOne).toHaveBeenCalledWith('uuid-1');

    serviceMock.update.mockResolvedValue({ id: 'uuid-1', done: true });
    await controller.update('uuid-1', { done: true });
    expect(serviceMock.update).toHaveBeenCalledWith('uuid-1', { done: true });

    serviceMock.remove.mockResolvedValue(undefined);
    await controller.remove('uuid-1');
    expect(serviceMock.remove).toHaveBeenCalledWith('uuid-1');
  });
});
