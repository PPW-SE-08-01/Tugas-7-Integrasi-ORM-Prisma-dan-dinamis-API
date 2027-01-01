import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Task Manager API (Nadia Tambunan) is running!';
  }
}
