# Laporan Tugas 7 — Integrasi ORM Prisma dan Dinamis API (Modul 10)

## Identitas Mahasiswa

- **Nama:** Ryvanda
- **NIM:** 103122400027
- **Kelas:** SE 08-01

---

## Deskripsi Proyek

Lanjutan dari backend **Task Manager** berbasis **NestJS 12** (ESM / `"type": "module"`). Pada Tugas 7 (Modul 10), penyimpanan sementara di memori diganti dengan basis data relasional **PostgreSQL** menggunakan **Prisma ORM 7** (`@prisma/adapter-pg` + driver `pg`). Selain operasi CRUD persisten, endpoint `GET /tasks` juga diperluas menjadi **API dinamis** yang mendukung filter berdasarkan `priority`, `done`, dan pencarian kata kunci `search` (*case-insensitive*).

---

## Struktur Folder

```text
103122400027_Ryvanda/
├── assets/
│   ├── crud-dan-filter-dinamis.png
│   ├── error-handling-p2025.png
│   ├── migrasi-prisma-postgresql.png
│   ├── prisma-studio.png
│   └── struktur-prisma-schema.png
├── prisma/
│   ├── migrations/
│   │   ├── 20261229030242_init/
│   │   │   └── migration.sql
│   │   └── migration_lock.toml
│   └── schema.prisma
├── src/
│   ├── common/
│   │   └── filters/
│   │       └── http-exception.filter.ts
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── tasks/
│   │   ├── dto/
│   │   │   ├── create-task.dto.ts
│   │   │   ├── query-task.dto.ts
│   │   │   └── update-task.dto.ts
│   │   ├── tasks.controller.spec.ts
│   │   ├── tasks.controller.ts
│   │   ├── tasks.module.ts
│   │   ├── tasks.service.spec.ts
│   │   └── tasks.service.ts
│   ├── app.controller.spec.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts
├── test/
│   └── app.e2e-spec.ts
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── .prettierrc
├── nest-cli.json
├── package.json
├── package-lock.json
├── prisma.config.ts
├── requests.http
├── tsconfig.build.json
├── tsconfig.json
├── vitest.config.e2e.ts
└── vitest.config.ts
```

> File `.env` dan folder hasil generate `src/generated/` dikecualikan dari Git melalui `.gitignore`, sedangkan `.env.example` dan `prisma/migrations/` ikut disertakan agar struktur database dapat direproduksi.

---

## Pembahasan Implementasi (Modul 10)

### 1. Konfigurasi Prisma 7 (`.env.example` & `prisma.config.ts`)
Prisma 7 membaca URL koneksi database dari `prisma.config.ts` menggunakan `defineConfig` dan `env('DATABASE_URL')` dengan `dotenv/config`.

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/ppw_tugas7_db?schema=public"
```

### 2. Schema Model `Task` & Enum `Priority` (`prisma/schema.prisma`)
![Struktur Proyek, prisma/schema.prisma, dan prisma.config.ts](./assets/struktur-prisma-schema.png)

Model `Task` dipetakan ke tabel PostgreSQL `tasks` melalui `@@map("tasks")`, dengan generator ESM (`provider = "prisma-client"`, `output = "../src/generated/prisma"`, `moduleFormat = "esm"`, `importFileExtension = "js"`):

- `id`: `String @id @default(uuid())`
- `title`: `String @db.VarChar(200)`
- `description`: `String? @db.Text`
- `dueDate`: `DateTime?`
- `priority`: `Priority @default(medium)` (`low | medium | high`)
- `done`: `Boolean @default(false)`
- `createdAt`: `DateTime @default(now())`
- `updatedAt`: `DateTime @updatedAt`

### 3. Migrasi Basis Data (`prisma/migrations/20261229030242_init/migration.sql`)
![Hasil Migrasi Prisma dan Struktur Tabel PostgreSQL](./assets/migrasi-prisma-postgresql.png)

Perintah `npx prisma migrate dev --name init` menghasilkan migrasi SQL berikut:

```sql
-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('low', 'medium', 'high');

-- CreateTable
CREATE TABLE "tasks" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "dueDate" TIMESTAMP(3),
    "priority" "Priority" NOT NULL DEFAULT 'medium',
    "done" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);
```

### 4. `PrismaService` & `@Global() PrismaModule`
- `PrismaService` mewarisi `PrismaClient` dari `../generated/prisma/client.js`, menggunakan adapter PostgreSQL `PrismaPg` (`@prisma/adapter-pg`), serta mengimplementasikan `OnModuleInit` (`$connect()`) dan `OnModuleDestroy` (`$disconnect()`).
- `PrismaModule` diberi dekorator `@Global()` dan diimpor oleh `AppModule`, sehingga `PrismaService` dapat langsung di-inject ke `TasksService`.

### 5. API Dinamis & Filter Query (`GET /tasks`)
Melalui `QueryTaskDto`, endpoint `GET /tasks` menerima query parameter opsional yang divalidasi oleh `ValidationPipe`:

| Query Param | Nilai | Perilaku |
| :--- | :--- | :--- |
| `priority` | `low` \| `medium` \| `high` | Filter task berdasarkan prioritas |
| `done` | `true` \| `false` | Filter task berdasarkan status selesai |
| `search` | string bebas | Pencarian *case-insensitive* pada `title` atau `description` |

Apabila tidak ada query parameter, endpoint mengembalikan seluruh task terurut berdasarkan `createdAt` menurun (`desc`).

### 6. Penanganan Error Prisma `P2025` & Validasi
Pada `update` dan `remove`, ketika ID tidak ditemukan di tabel `tasks`, Prisma melempar `Prisma.PrismaClientKnownRequestError` dengan kode `P2025`. Error ini ditangkap dan diterjemahkan menjadi `NotFoundException` (`404 Not Found`) dengan format respons seragam dari `HttpExceptionFilter`.

---

## Hasil Verifikasi & Pengujian

### 1. Build, Lint, Unit Test, dan E2E Test (PostgreSQL)
- `npx prisma migrate dev --name init` — migrasi `20261229030242_init` berhasil diterapkan ke `ppw_tugas7_db`.
- `npm run build` — lulus tanpa error.
- `npm run lint` (`oxlint --type-aware src/ test/`) — `Found 0 warnings and 0 errors.`
- `npm test` (`vitest run`) — **3 test files passed, 9/9 tests passed** (mocked `PrismaService`: dynamic `where`, defaults, `P2025` -> `NotFoundException`).
- `npm run test:e2e` — **1 test file passed, 4/4 tests passed** terhadap PostgreSQL asli (full CRUD persistence, filter dinamis `priority`/`done`/`search`, validasi `400`, dan `404` pada `P2025`).

### 2. Pengujian Live HTTP (`curl`) & Verifikasi PostgreSQL (`psql`)

![Pengujian CRUD Persisten dan Filter Dinamis API Tugas 7](./assets/crud-dan-filter-dinamis.png)

![Pengujian Error Handling Prisma P2025, Validasi, dan Test Tugas 7](./assets/error-handling-p2025.png)

```text
GET / -> Hello World!

POST /tasks (1) -> 201 Created
{"id":"68e8338e-6972-4cdf-afeb-648057d4e37a","title":"Integrasi Prisma ORM","description":"Migrasi NestJS ke PostgreSQL","dueDate":"2026-12-31T17:00:00.000Z","priority":"high","done":false,"createdAt":"2026-12-29T03:03:37.302Z","updatedAt":"2026-12-29T03:03:37.302Z"}

POST /tasks (2) -> 201 Created
{"id":"c0e0cf19-7440-4d7b-b047-66a996c5db14","title":"Tulis Laporan Modul 10","description":"Dokumentasi hasil uji API","dueDate":null,"priority":"low","done":false,"createdAt":"2026-12-29T03:03:37.504Z","updatedAt":"2026-12-29T03:03:37.504Z"}

GET /tasks?priority=high&done=false&search=prisma -> 200 OK
[{"id":"68e8338e-6972-4cdf-afeb-648057d4e37a","title":"Integrasi Prisma ORM","description":"Migrasi NestJS ke PostgreSQL","dueDate":"2026-12-31T17:00:00.000Z","priority":"high","done":false,"createdAt":"2026-12-29T03:03:37.302Z","updatedAt":"2026-12-29T03:03:37.302Z"}]

PATCH /tasks/c0e0cf19-7440-4d7b-b047-66a996c5db14 -> 200 OK
{"id":"c0e0cf19-7440-4d7b-b047-66a996c5db14","title":"Tulis Laporan Modul 10","description":"Dokumentasi hasil uji API","dueDate":null,"priority":"low","done":true,"createdAt":"2026-12-29T03:03:37.504Z","updatedAt":"2026-12-29T03:03:37.673Z"}

POST /tasks ({"title":""}) -> HTTP 400
{"statusCode":400,"path":"/tasks","timestamp":"2026-12-29T03:03:37.737Z","message":{"message":["title must be longer than or equal to 1 characters"],"error":"Bad Request","statusCode":400}}

PATCH /tasks/tidak-ada -> HTTP 404 (P2025)
{"statusCode":404,"path":"/tasks/tidak-ada","timestamp":"2026-12-29T03:03:37.772Z","message":{"message":"Task dengan id tidak-ada tidak ditemukan","error":"Not Found","statusCode":404}}

DELETE /tasks/tidak-ada -> HTTP 404 (P2025)
{"statusCode":404,"path":"/tasks/tidak-ada","timestamp":"2026-12-29T03:03:37.796Z","message":{"message":"Task dengan id tidak-ada tidak ditemukan","error":"Not Found","statusCode":404}}
```

Hasil verifikasi tabel PostgreSQL (`ppw_tugas7_db`) saat kedua data tersimpan:

```text
         title          | priority | done
------------------------+----------+------
 Tulis Laporan Modul 10 | low      | t
 Integrasi Prisma ORM   | high     | f
```

### 3. Tampilan Data pada Prisma Studio

![Tampilan Tabel tasks di Prisma Studio](./assets/prisma-studio.png)

Prisma Studio (`npx prisma studio --port 5555`) menampilkan ketiga data `Task` yang tersimpan secara permanen di tabel `tasks` pada database PostgreSQL `ppw_tugas7_db` hasil pengujian endpoint `POST /tasks` dan `PATCH /tasks/:id`.

---

## Cara Menjalankan

```bash
cd 103122400027_Ryvanda
cp .env.example .env   # Sesuaikan DATABASE_URL PostgreSQL lokal
npm install
npx prisma migrate dev
npm run start:dev
```

Server berjalan di `http://localhost:3001`. Daftar request pengujian tersedia pada file [requests.http](./requests.http).

---

## Kesimpulan

Integrasi **Prisma ORM 7** (`@prisma/adapter-pg`) dengan **PostgreSQL** membuat data `Task` tersimpan secara permanen dan tetap terjaga saat server dimulai ulang. Pola `PrismaModule` (`@Global()`) menjaga integrasi tetap rapi sesuai prinsip *Dependency Injection* NestJS, filter query dinamis mempermudah pencarian data tanpa mengubah kontrak dasar endpoint, dan pemetaan kode error `P2025` ke `NotFoundException` memastikan respons API tetap konsisten.
