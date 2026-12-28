# Perancangan Pemrograman Backend — Tugas-7 (Integrasi ORM Prisma & Dynamic API)

# nama  : Ahmad Shofi
# nim : 103122400024

Proyek ini adalah implementasi REST API backend berbasis **NestJS** yang terintegrasi dengan **Prisma ORM 7.10.1** menggunakan PostgreSQL driver adapter (`@prisma/adapter-pg` dan `pg`) serta database **PostgreSQL** (`tugas7_db`). Fokus utama dari Tugas-7 adalah membangun operasi CRUD lengkap pada resource `/tasks` dengan dukungan **API dinamis** (pencarian kata kunci, filter enum, sorting berbasis whitelist, dan pagination), validasi input ketat menggunakan DTO, serta penanganan error database yang terstruktur.

---

## Fitur Utama

- **Integrasi Prisma 7 + PostgreSQL Adapter:** Koneksi database dikelola melalui `PrismaService` (`@Global()`) yang menginisialisasi `Pool` dari `pg` dan membungkusnya ke dalam `PrismaPg`.
- **Konfigurasi Terpisah (`prisma.config.cjs`):** Skema Prisma tidak lagi menyimpan `url` secara inline; path schema, direktori migrasi, dan `DATABASE_URL` diatur terpusat melalui `prisma.config.cjs`.
- **Validasi Input & Transformasi Global:** `ValidationPipe` diaktifkan secara global di `src/main.ts` dengan opsi `whitelist: true`, `forbidNonWhitelisted: true`, dan `transform: true` untuk mencegah field ilegal dan mengonversi tipe query string otomatis.
- **Query Dinamis Aman:** Endpoint `GET /tasks` mendukung kombinasi `search`, `status`, `priority`, `sortBy` (whitelist), `order`, `page`, dan `limit` dengan format respons standar `{ data, meta }`.
- **Error Mapping Terstruktur:** Error Prisma dan validasi diterjemahkan langsung ke HTTP status code yang sesuai (`400 Bad Request`, `404 Not Found`, `409 Conflict`).

---

## Tech Stack

| Kategori | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Framework** | NestJS | Arsitektur modular (Controller, Service, Module, Pipe) |
| **ORM** | Prisma CLI & Client (`7.10.1`) | Query builder type-safe dan manajemen migrasi |
| **DB Adapter** | `@prisma/adapter-pg`, `pg` | Driver adapter PostgreSQL untuk Prisma 7 |
| **Database** | PostgreSQL (`postgresql-x64-19`) | Database lokal `tugas7_db` pada port `5432` |
| **Validasi** | `class-validator`, `class-transformer`, `@nestjs/mapped-types` | Validasi DTO dan transformasi query parameter |
| **Environment** | `dotenv` | Memuat `.env` saat startup melalui `import "dotenv/config"` |

---

## Struktur Direktori

```text
perancangan-pemrograman-be/
├── prisma/
│   ├── migrations/
│   │   ├── 20261228090140_init/
│   │   │   └── migration.sql
│   │   └── migration_lock.toml
│   └── schema.prisma
├── src/
│   ├── prisma/
│   │   ├── prisma.module.ts       # @Global() module penyedia PrismaService
│   │   └── prisma.service.ts      # Integrasi PrismaClient + PrismaPg + pg Pool
│   ├── tasks/
│   │   ├── dto/
│   │   │   ├── create-task.dto.ts # Validasi payload POST /tasks & enum DTO
│   │   │   ├── find-tasks.dto.ts  # Validasi query dinamis GET /tasks & whitelist sortBy
│   │   │   └── update-task.dto.ts # PartialType dari CreateTaskDto untuk PATCH
│   │   ├── tasks.controller.ts    # Routing REST endpoint /tasks
│   │   ├── tasks.module.ts        # Registrasi controller & service tasks
│   │   └── tasks.service.ts       # Logika CRUD, query dinamis, dan error mapping
│   ├── app.module.ts              # Root module (PrismaModule, TasksModule)
│   └── main.ts                    # Entry point, dotenv/config, ValidationPipe global
├── .env                           # Konfigurasi lokal (diabaikan oleh git)
├── .gitignore
├── package.json
├── prisma.config.cjs              # Konfigurasi Prisma CLI
└── README.md