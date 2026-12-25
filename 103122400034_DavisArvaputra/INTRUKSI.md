# INTRUKSI.md — Tugas 7 (Modul 10: Integrasi ORM Prisma & PostgreSQL)

## Aturan Batasan
- Fokus perubahan **hanya pada lapisan penyimpanan data**.
- **JANGAN ubah** `src/tasks/tasks.controller.ts`, `src/tasks/dto/create-task.dto.ts`, `src/tasks/dto/update-task.dto.ts`, `src/tasks/tasks.module.ts`, `HttpExceptionFilter`, konfigurasi CORS, dan port (`3001`) di `src/main.ts` dari proyek Modul 9.
- Pastikan `.env` tetap berada di `.gitignore` dan **tidak di-commit**. Folder `prisma/migrations/` **wajib ikut di-commit**.

---

## Langkah 1: Pastikan PostgreSQL & Database `webpro` Siap
- Pastikan PostgreSQL berjalan di `localhost:5432` dan database kosong bernama `webpro` tersedia.
- Connection string lokal yang digunakan:
  ```text
  postgresql://postgres:postgres@localhost:5432/webpro?schema=public
  ```
- Jika kredensial PostgreSQL lokal berbeda atau database `webpro` belum ada, buat database `webpro` terlebih dahulu atau laporkan sebelum menjalankan migrasi.

---

## Langkah 2: Instalasi & Inisialisasi Prisma
Jalankan di dalam folder `Tugas-7-Integrasi-ORM-Prisma-dan-dinamis-API`:
```bash
npm install
npm install -D prisma@7.10.0
npm install @prisma/client
npx prisma init --datasource-provider postgresql
```
*(Catatan kompatibilitas: pastikan versi `@prisma/client` cocok dengan versi `prisma`. Jika versi Prisma 7 pada environment memakai `prisma.config.ts` / driver adapter `@prisma/adapter-pg` dan menolak `url` langsung di `schema.prisma`, sesuaikan konfigurasi koneksi Prisma 7 tersebut tanpa mengubah model `Task`, enum `Priority`, maupun kontrak API.)*

Isi file `.env` di root proyek:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/webpro?schema=public"
```
Pastikan `.env` tercatat di `.gitignore`.

---

## Langkah 3: Desain `prisma/schema.prisma`
Atur `prisma/schema.prisma` agar memuat generator, datasource PostgreSQL, `enum Priority`, dan `model Task`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Priority {
  low
  medium
  high
}

model Task {
  id          String    @id @default(uuid())
  title       String
  description String?
  dueDate     DateTime?
  priority    Priority  @default(medium)
  done        Boolean   @default(false)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@map("tasks")
}
```

---

## Langkah 4: Migrasi Pertama & Generate Prisma Client
Jalankan:
```bash
npx prisma migrate dev --name init
```
Verifikasi bahwa folder `prisma/migrations/<timestamp>_init/migration.sql` terbentuk dan memuat pembuatan `TYPE "Priority"` serta `TABLE "tasks"` dengan primary key `"id"`.

---

## Langkah 5: Buat `PrismaService` & `PrismaModule`, lalu Daftarkan di `AppModule`

### 1. `src/prisma/prisma.service.ts`
```ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

### 2. `src/prisma/prisma.module.ts`
```ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

### 3. `src/app.module.ts`
Daftarkan `PrismaModule` bersama `TasksModule` (jangan meng-import `AuthModule` karena baru ada di Modul 11, kecuali memang sudah ada di starter):
```ts
import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [PrismaModule, TasksModule],
})
export class AppModule {}
```

---

## Langkah 6: Hubungkan `src/tasks/tasks.service.ts` ke Prisma
Ganti seluruh implementasi array in-memory pada `src/tasks/tasks.service.ts` menjadi:

```ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.task.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException(`Task dengan id ${id} tidak ditemukan`);
    }
    return task;
  }

  create(dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        priority: dto.priority ?? 'medium',
      },
    });
  }

  async update(id: string, dto: UpdateTaskDto) {
    try {
      return await this.prisma.task.update({
        where: { id },
        data: {
          ...dto,
          dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Task dengan id ${id} tidak ditemukan`);
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.task.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Task dengan id ${id} tidak ditemukan`);
      }
      throw error;
    }
  }
}
```

---

## Langkah 7: Build & Verifikasi Akhir
1. Jalankan `npm run build` untuk memastikan tidak ada error TypeScript.
2. Jalankan server (`npm run start:dev`) di `http://localhost:3001` dan uji seluruh endpoint:
   - `POST /tasks` → status `201`, data masuk ke tabel `tasks`.
   - `GET /tasks` → status `200`, mengembalikan array JSON terurut dari terbaru (`createdAt desc`).
   - `GET /tasks/:id` → status `200` jika ada, `404` jika tidak ada.
   - `PATCH /tasks/:id` → status `200` (misal `{ "done": true }`), `404` jika ID tidak ada (error Prisma `P2025`).
   - `DELETE /tasks/:id` → status `204` jika ada, `404` jika ID tidak ada.
3. Pastikan data tetap tersimpan setelah server di-restart.
