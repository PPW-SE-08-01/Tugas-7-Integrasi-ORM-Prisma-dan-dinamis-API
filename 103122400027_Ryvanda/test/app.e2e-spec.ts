import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Task Manager API with Prisma (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const createdIds: string[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableCors({ origin: 'http://localhost:5173' });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterEach(async () => {
    if (createdIds.length > 0) {
      await prisma.task.deleteMany({
        where: { id: { in: createdIds.splice(0) } },
      });
    }
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET / returns Hello World!', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('persists full CRUD lifecycle in PostgreSQL', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: 'E2E Prisma Task',
        description: 'Uji persistensi PostgreSQL',
        priority: 'high',
        dueDate: '2026-12-31T17:00:00.000Z',
      })
      .expect(201);

    const created = createRes.body as {
      id: string;
      title: string;
      priority: string;
      done: boolean;
    };
    createdIds.push(created.id);
    expect(created.title).toBe('E2E Prisma Task');
    expect(created.priority).toBe('high');
    expect(created.done).toBe(false);

    const getRes = await request(app.getHttpServer())
      .get(`/tasks/${created.id}`)
      .expect(200);
    expect((getRes.body as { id: string }).id).toBe(created.id);

    const patchRes = await request(app.getHttpServer())
      .patch(`/tasks/${created.id}`)
      .send({ done: true })
      .expect(200);
    expect((patchRes.body as { done: boolean }).done).toBe(true);

    await request(app.getHttpServer())
      .delete(`/tasks/${created.id}`)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/tasks/${created.id}`)
      .expect(404);
  });

  it('supports dynamic filtering by priority, done, and search', async () => {
    const t1 = (
      await request(app.getHttpServer())
        .post('/tasks')
        .send({
          title: 'Integrasi Prisma ORM E2E',
          description: 'Migrasi PostgreSQL',
          priority: 'high',
        })
        .expect(201)
    ).body as { id: string };
    createdIds.push(t1.id);

    const t2 = (
      await request(app.getHttpServer())
        .post('/tasks')
        .send({
          title: 'Dokumentasi README E2E',
          description: 'Laporan praktikum',
          priority: 'low',
        })
        .expect(201)
    ).body as { id: string };
    createdIds.push(t2.id);

    await request(app.getHttpServer())
      .patch(`/tasks/${t2.id}`)
      .send({ done: true })
      .expect(200);

    const filteredRes = await request(app.getHttpServer())
      .get('/tasks?priority=high&done=false&search=prisma')
      .expect(200);
    const filtered = filteredRes.body as Array<{ id: string }>;
    expect(filtered.some((item) => item.id === t1.id)).toBe(true);
    expect(filtered.some((item) => item.id === t2.id)).toBe(false);

    const doneRes = await request(app.getHttpServer())
      .get('/tasks?done=true&search=readme')
      .expect(200);
    const doneList = doneRes.body as Array<{ id: string }>;
    expect(doneList.some((item) => item.id === t2.id)).toBe(true);
  });

  it('returns 400 on invalid input and 404 on P2025 missing IDs', async () => {
    await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: '' })
      .expect(400);

    const getMissing = await request(app.getHttpServer())
      .get('/tasks/tidak-ada')
      .expect(404);
    expect(getMissing.body).toMatchObject({
      statusCode: 404,
      path: '/tasks/tidak-ada',
    });

    const patchMissing = await request(app.getHttpServer())
      .patch('/tasks/tidak-ada')
      .send({ done: true })
      .expect(404);
    expect(patchMissing.body).toMatchObject({
      statusCode: 404,
      path: '/tasks/tidak-ada',
    });

    const deleteMissing = await request(app.getHttpServer())
      .delete('/tasks/tidak-ada')
      .expect(404);
    expect(deleteMissing.body).toMatchObject({
      statusCode: 404,
      path: '/tasks/tidak-ada',
    });
  });
});
