<!-- Watermark: NIM: 103122400018 | Nama: Muhammad Rasyid Ridho -->

# Tugas 7 — Integrasi ORM Prisma (PostgreSQL) & Dinamis API

- **Nama:** Muhammad Rasyid Ridho
- **NIM:** 103122400018
- **Kelas:** SE-08-01
- **Base Project:** Tugas 6 (`perancangan-pemrograman-be`)

## Deskripsi Singkat

Pengembangan REST API **Tasks** dari Tugas 6 yang sebelumnya menggunakan *in-memory array*, kini terhubung ke database **PostgreSQL** menggunakan **Prisma ORM**, lengkap dengan **Dinamis API** (filter, search, dan sorting via query params) serta visualisasi data melalui **Prisma Studio**.

## Daftar Endpoint

Base URL: `http://localhost:3001`

| Method | Endpoint | Keterangan | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Cek status server (`Hello World!`) | `200 OK` |
| `GET` | `/tasks` | Ambil semua task (mendukung query dinamis) | `200 OK` |
| `GET` | `/tasks/:id` | Detail task berdasarkan ID | `200 OK` / `404 Not Found` |
| `POST` | `/tasks` | Tambah task baru ke PostgreSQL | `201 Created` / `400 Bad Request` |
| `PATCH` | `/tasks/:id` | Update data task | `200 OK` / `404 Not Found` |
| `DELETE` | `/tasks/:id` | Hapus task dari PostgreSQL | `204 No Content` / `404 Not Found` |

### Query Parameter Dinamis pada `GET /tasks`

| Parameter | Nilai | Fungsi |
| :--- | :--- | :--- |
| `search` | string | Pencarian case-insensitive di `title` & `description` |
| `priority` | `low` \| `medium` \| `high` | Filter berdasarkan prioritas |
| `done` | `true` \| `false` | Filter berdasarkan status selesai |
| `sortBy` | `createdAt` \| `dueDate` \| `title` \| `priority` | Kolom pengurutan (default: `createdAt`) |
| `order` | `asc` \| `desc` | Arah pengurutan (default: `desc`) |

Contoh:
```text
GET /tasks?search=prisma&priority=high&done=false&sortBy=createdAt&order=desc
```

## Struktur Folder

```text
103122400018_MuhammadRasyidRidho/
├── .env.example
├── api-test.http
├── nest-cli.json
├── package.json
├── README.md
├── tsconfig.build.json
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
└── src/
    ├── main.ts
    ├── app.module.ts
    ├── app.controller.ts
    ├── app.service.ts
    ├── prisma/
    │   ├── prisma.module.ts
    │   └── prisma.service.ts
    ├── common/
    │   └── filters/
    │       └── http-exception.filter.ts
    └── tasks/
        ├── tasks.module.ts
        ├── tasks.controller.ts
        ├── tasks.service.ts
        └── dto/
            ├── create-task.dto.ts
            ├── query-task.dto.ts
            └── update-task.dto.ts
```

## Cara Menjalankan

1. **Install dependensi**
   ```bash
   cd Tugas-7-Integrasi-ORM-Prisma-dan-dinamis-API/103122400018_MuhammadRasyidRidho
   npm install
   ```

2. **Jalankan PostgreSQL via Docker & siapkan `.env`**
   ```bash
   docker compose up -d
   cp .env.example .env
   ```
   `DATABASE_URL` di `.env.example` sudah langsung cocok dengan `docker-compose.yml` (`postgres:postgres@localhost:5435/tasks_db`).

3. **Generate Prisma Client, migrasi, & seed data**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```

4. **Jalankan server NestJS**
   ```bash
   npm run start:dev
   ```
   Server berjalan di `http://localhost:3001`.

5. **Buka Prisma Studio**
   Di terminal baru:
   ```bash
   npm run prisma:studio
   ```
   Prisma Studio akan terbuka di browser (`http://localhost:5555`) untuk melihat dan mengelola tabel `Task`.

## Pengujian API

Gunakan `api-test.http` (ekstensi **REST Client** VS Code) atau `curl` untuk menguji seluruh endpoint CRUD dan filter dinamis.
