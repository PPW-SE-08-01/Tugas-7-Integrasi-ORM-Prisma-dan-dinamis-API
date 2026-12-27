import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Task Manager REST API (NestJS + Prisma + PostgreSQL) is running!';
  }
}
