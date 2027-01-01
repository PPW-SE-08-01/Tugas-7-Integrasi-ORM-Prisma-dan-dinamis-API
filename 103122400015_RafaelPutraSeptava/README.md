# Modul 10 - Basis Data Relasional dan Prisma ORM (PostgreSQL)

- Nama: Rafael Putra Septava
- NIM: 103122400015
- Kelas: SE-08-01

## Deskripsi Program

Program ini merupakan aplikasi REST API untuk mengelola data task menggunakan **NestJS**, **Prisma ORM 7**, dan **PostgreSQL**. Aplikasi mendukung operasi CRUD—Create, Read, Update, dan Delete—serta menggunakan `TasksController`, `TasksService`, `PrismaService`, DTO, entity, migration, dan filter exception.

Setiap task memiliki:

- `id`: identifier unik
- `title`: judul task
- `description`: deskripsi optional
- `dueDate`: tenggat waktu optional
- `priority`: `low`, `medium`, atau `high`
- `done`: status penyelesaian
- `createdAt`: waktu data dibuat
- `updatedAt`: waktu data diperbarui

## Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/tasks` | Membuat task baru |
| GET | `/tasks` | Menampilkan seluruh task |
| GET | `/tasks/:id` | Menampilkan task berdasarkan ID |
| PATCH | `/tasks/:id` | Memperbarui task |
| DELETE | `/tasks/:id` | Menghapus task |

Contoh body untuk membuat task:

```json
{
  "title": "Tugas pertama",
  "description": "Contoh deskripsi task",
  "dueDate": "2026-12-31",
  "priority": "high"
}
```

## Struktur Utama

```text
prisma/
  schema.prisma
  migrations/
src/
  prisma/
    prisma.module.ts
    prisma.service.ts
  tasks/
    dto/
    entities/
    common/filters/
    tasks.controller.ts
    tasks.module.ts
    tasks.service.ts
  app.module.ts
  main.ts
```

## Cara Menjalankan

1. Install dependency:

```bash
npm install
```

2. Generate Prisma Client:

```bash
npx prisma generate
```

3. Jalankan migration:

```bash
npx prisma migrate dev --name init
```

4. Jalankan aplikasi dalam development mode:

```bash
npm run start:dev
```

Server berjalan pada port `3001` secara default.

## Prisma Studio

Prisma Studio digunakan untuk melihat dan mengelola tabel `tasks` secara visual:

```bash
npx prisma studio
```

### Bukti Migrasi

![Hasil migrasi Prisma](images/migrate.png)

Gambar tersebut menunjukkan bahwa schema database sudah sinkron dan tidak ada migration baru yang tertunda.

### Bukti Data pada Prisma Studio

![Data tabel Task pada Prisma Studio](images/prisma_studio.png)

Gambar tersebut menunjukkan sebuah data pada tabel `tasks` dengan judul **Tugas pertama**, kolom `done` bernilai `false`, serta priority bernilai `low`.
