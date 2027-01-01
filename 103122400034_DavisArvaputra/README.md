# Laporan Praktikum Minggu 10 — Integrasi ORM Prisma & PostgreSQL (Tugas 7)

* **Nama:** Davis Arvaputra Dwiansyah
* **NIM:** 103122400034
* **Kelas:** SE-08-01
* **Mata Kuliah:** Perancangan dan Pemrograman Web

---

## 10.1 Tujuan & Aturan Batasan

Tugas 7 (Modul 10) bertujuan mengganti penyimpanan data *in-memory* pada proyek NestJS Modul 9 menjadi penyimpanan persisten menggunakan **PostgreSQL** dan **Prisma ORM**.

Batasan implementasi yang dijaga:
* Perubahan difokuskan pada lapisan penyimpanan data (`PrismaModule`, `PrismaService`, `AppModule`, dan `TasksService`).
* Kontrak API tetap sama: [`src/tasks/tasks.controller.ts`](src/tasks/tasks.controller.ts), [`src/tasks/dto/create-task.dto.ts`](src/tasks/dto/create-task.dto.ts), [`src/tasks/dto/update-task.dto.ts`](src/tasks/dto/update-task.dto.ts), [`src/tasks/tasks.module.ts`](src/tasks/tasks.module.ts), [`src/common/filters/http-exception.filter.ts`](src/common/filters/http-exception.filter.ts), konfigurasi CORS (`http://localhost:5173`), dan port `3001` pada [`src/main.ts`](src/main.ts) tidak diubah.
* File `.env` tetap berada di [`.gitignore`](.gitignore) dan tidak di-commit, sedangkan folder `prisma/migrations/` ikut di-commit.

---

## 10.2 Setup PostgreSQL & Database `webpro`

Database PostgreSQL dijalankan pada `localhost:5432` menggunakan container Docker (`postgres:16`) dengan database `webpro`:

```bash
docker run -d \
  --name webpro-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=webpro \
  -p 5432:5432 \
  postgres:16
```

Connection string yang digunakan pada file `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/webpro?schema=public"
```

---

## 10.3 Instalasi & Konfigurasi Prisma 7

Dependensi Prisma yang dipasang pada proyek ([`package.json`](package.json)):
* `prisma@7.10.0` (devDependency)
* `@prisma/client@7.10.0`
* `@prisma/adapter-pg` & `pg` (driver adapter PostgreSQL untuk Prisma 7)
* `dotenv` (memuat variabel lingkungan dari `.env`)

Karena Prisma 7 memisahkan konfigurasi `url` datasource dari `schema.prisma`, konfigurasi koneksi didefinisikan di [`prisma7.config.ts`](prisma7.config.ts):

```ts
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env['DATABASE_URL'],
  },
});
```

---

## 10.4 Desain `prisma/schema.prisma`

Skema database didefinisikan pada [`prisma/schema.prisma`](prisma/schema.prisma) dengan `enum Priority` dan `model Task` yang dipetakan ke tabel `tasks`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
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

## 10.5 Migrasi Pertama & Generate Prisma Client

Migrasi awal dijalankan dengan perintah:

```bash
npx prisma migrate dev --name init
```

Hasil migrasi tersimpan di [`prisma/migrations/20261225064136_init/migration.sql`](prisma/migrations/20261225064136_init/migration.sql) yang membentuk:
* `CREATE TYPE "Priority" AS ENUM ('low', 'medium', 'high');`
* `CREATE TABLE "tasks"` dengan `CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")`.

Prisma Client juga di-generate ke `node_modules/@prisma/client` melalui:

```bash
npx prisma generate
```

---

## 10.6 `PrismaService`, `PrismaModule`, dan `AppModule`

### 1. `PrismaService`
[`src/prisma/prisma.service.ts`](src/prisma/prisma.service.ts) mewarisi `PrismaClient` dengan adapter `PrismaPg` (`@prisma/adapter-pg`) serta mengimplementasikan `OnModuleInit` (`$connect()`) dan `OnModuleDestroy` (`$disconnect()`).

### 2. `PrismaModule`
[`src/prisma/prisma.module.ts`](src/prisma/prisma.module.ts) ditandai dengan dekorator `@Global()` agar `PrismaService` dapat langsung di-inject di module fitur tanpa perlu meng-import ulang di setiap module.

### 3. `AppModule`
[`src/app.module.ts`](src/app.module.ts) mendaftarkan `PrismaModule` bersama `TasksModule`:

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

## 10.7 Integrasi `TasksService` dengan Prisma

Seluruh operasi array *in-memory* pada [`src/tasks/tasks.service.ts`](src/tasks/tasks.service.ts) diganti dengan query Prisma:
* `findAll()` → `prisma.task.findMany({ orderBy: { createdAt: 'desc' } })`
* `findOne(id)` → `prisma.task.findUnique({ where: { id } })`, melempar `NotFoundException` jika tidak ditemukan.
* `create(dto)` → `prisma.task.create(...)`, mengonversi `dueDate` menjadi `Date` jika diisi dan default `priority: 'medium'`.
* `update(id, dto)` → `prisma.task.update(...)`, menangkap error `Prisma.PrismaClientKnownRequestError` dengan kode `P2025` menjadi `NotFoundException`.
* `remove(id)` → `prisma.task.delete(...)`, menangkap error `P2025` menjadi `NotFoundException`.

---

## 10.8 Build & Verifikasi Endpoint

### 1. Build Proyek
```bash
pnpm run build
```
Build (`nest build`) berhasil tanpa error TypeScript.

### 2. Menjalankan Server
```bash
pnpm run start:dev
```
Server berjalan di `http://localhost:3001`.

### 3. Hasil Pengujian Endpoint & Persistensi
Seluruh endpoint CRUD dan skenario error telah diuji terhadap PostgreSQL:

| Endpoint | Skenario | Status HTTP | Hasil |
| :--- | :--- | :---: | :--- |
| `POST /tasks` | Membuat task baru (`title`, `priority`) | `201` | Data tersimpan di tabel `tasks` |
| `GET /tasks` | Mengambil seluruh daftar task | `200` | Mengembalikan array JSON terurut `createdAt desc` |
| `GET /tasks/:id` | Mengambil 1 task valid | `200` | Mengembalikan detail task |
| `GET /tasks/:id` | ID tidak ditemukan (`/tasks/tidak-ada`) | `404` | `NotFoundException` via `HttpExceptionFilter` |
| `PATCH /tasks/:id` | Update task valid (`{ "done": true }`) | `200` | Field `done` berubah menjadi `true` |
| `PATCH /tasks/:id` | ID tidak ditemukan | `404` | Error Prisma `P2025` dikonversi ke `404` |
| `GET /tasks/:id` | Setelah server di-restart | `200` | Data tetap tersimpan di PostgreSQL (`done: true`) |
| `DELETE /tasks/:id` | Hapus task valid | `204` | Data terhapus dari tabel `tasks` |
| `DELETE /tasks/:id` | Hapus ulang ID yang sudah dihapus | `404` | Error Prisma `P2025` dikonversi ke `404` |
