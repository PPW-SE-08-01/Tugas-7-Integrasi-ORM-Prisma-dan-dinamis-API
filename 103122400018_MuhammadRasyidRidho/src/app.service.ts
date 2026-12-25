// Watermark: NIM: 103122400018 | Nama: Muhammad Rasyid Ridho
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
