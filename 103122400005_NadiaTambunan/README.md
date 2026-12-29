# Tugas 7 / Modul 10 - Integrasi ORM Prisma & Dinamis API (PostgreSQL)

Nama: **Nadia Tambunan**  
NIM: **103122400005**

Proyek ini adalah backend **Task Management REST API** berbasis **NestJS** yang terhubung ke database relasional **PostgreSQL** menggunakan **Prisma ORM**.

---

## Arsitektur Singkat

```text
Client (REST Client / Postman / Frontend)
   │
   ▼
main.ts (CORS + ValidationPipe + HttpExceptionFilter)
   │
   ▼
TasksController  --->  menerima HTTP request & parameter dinamis (:id)
   │
   ▼
TasksService     --->  logika bisnis CRUD + penanganan error Prisma (P2025 -> 404)
   │
   ▼
PrismaService    --->  koneksi ke PostgreSQL via PrismaClient (Global PrismaModule)
   │
   ▼
PostgreSQL (tabel `tasks`)
```

## Struktur Folder

- `prisma/schema.prisma` — definisi tabel `tasks` dan enum `Priority`
- `src/prisma/` — `PrismaModule` (`@Global`) dan `PrismaService` (koneksi database)
- `src/tasks/dto/` — validasi input (`CreateTaskDto` & `UpdateTaskDto`)
- `src/tasks/entities/task.entity.ts` — tipe `Priority` dan struktur entitas `Task`
- `src/tasks/tasks.controller.ts` — definisi endpoint REST API `/tasks`
- `src/tasks/tasks.service.ts` — operasi CRUD ke PostgreSQL lewat Prisma
- `src/common/filters/http-exception.filter.ts` — format response error yang konsisten
- `api-test.http` — skenario pengujian endpoint (bisa dibuka dengan ekstensi REST Client di VS Code)

## Daftar Endpoint

Base URL: `http://localhost:3001`

| Method | Endpoint | Fungsi | Status Sukses / Error |
| ------ | -------- | ------ | --------------------- |
| `GET` | `/` | Cek status server | `200 OK` |
| `GET` | `/tasks` | Ambil semua task (terbaru di atas) | `200 OK` |
| `GET` | `/tasks/:id` | Ambil satu task berdasarkan `id` | `200 OK` / `404 Not Found` |
| `POST` | `/tasks` | Buat task baru | `201 Created` / `400 Bad Request` |
| `PATCH` | `/tasks/:id` | Update sebagian data task | `200 OK` / `400` / `404` |
| `DELETE` | `/tasks/:id` | Hapus task berdasarkan `id` | `204 No Content` / `404 Not Found` |

## Cara Menjalankan

1. **Jalankan PostgreSQL** (misalnya lewat **Laragon** -> Start PostgreSQL) dan buat database bernama `webpro_nadia`.
2. **Salin file `.env.example` menjadi `.env`**, lalu sesuaikan `DATABASE_URL` dengan username/password PostgreSQL kamu.
   ```bash
   copy .env.example .env
   ```
3. **Install dependency & generate Prisma Client** (jika belum; jika pakai npm 10 dan muncul error peer dependency, tambahkan `--legacy-peer-deps`):
   ```bash
   npm install
   npx prisma generate
   ```
4. **Jalankan migrasi database** (membuat tabel `tasks` di PostgreSQL):
   ```bash
   npx prisma migrate dev --name init
   ```
5. **Jalankan server development**:
   ```bash
   npm run start:dev
   ```
6. **Uji endpoint** memakai file `api-test.http` atau Postman/Insomnia ke `http://localhost:3001`.
7. *(Opsional)* Lihat isi database dengan GUI bawaan Prisma:
   ```bash
   npx prisma studio
   ```

## Perintah Bermanfaat

- `npm run build` — kompilasi TypeScript ke folder `dist/`
- `npm test` — jalankan unit test (Vitest)
- `npm run lint` — cek kualitas kode dengan `oxlint`
