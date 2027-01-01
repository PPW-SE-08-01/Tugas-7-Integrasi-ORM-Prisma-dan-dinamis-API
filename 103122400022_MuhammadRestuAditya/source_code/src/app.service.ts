import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World! - Muhammad Restu Aditya (103122400022 - SE-08-01)';
  }
}
