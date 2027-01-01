# Modul-10-Implementasi-REST-API-PostgreSQL-dan-ORM-Prisma

# Tugas Praktikum Pemrograman Web

## Implementasi REST API + PostgreSQL + ORM (Prisma)

Pengembangan lanjutan dari proyek Task Manager NestJS (Modul 9) dengan mengganti penyimpanan data *in-memory* (`array`) menjadi basis data relasional **PostgreSQL** menggunakan **Prisma ORM**. Dilengkapi dengan `PrismaService` dan `PrismaModule` (`@Global()`) sebagai *provider* NestJS, pemodelan tabel `tasks` dan enum `Priority` pada `prisma/schema.prisma`, serta pembaruan `TasksService` untuk operasi CRUD persisten ke PostgreSQL.

### Identitas Mahasiswa

- **Nama:** Geusan Edurais Aria Daffa
- **NIM:** 103122400026
- **Kelas:** SE-08-01

---

### Screenshot Output

#### 1. Setup & Inisialisasi Prisma
Instalasi `prisma` dan `@prisma/client`, inisialisasi `npx prisma init --datasource-provider postgresql`, konfigurasi `DATABASE_URL` di `.env`, serta generate Prisma Client (`npx prisma generate`).
![Prisma Init](assets/prisma_init.png)

#### 2. Migrasi Basis Data PostgreSQL
Menjalankan `npx prisma migrate dev --name init` untuk membuat tabel `tasks` dan enum `Priority` pada basis data `webpro`.
![Prisma Migrate](assets/prisma_migrate.png)

#### 3. Inspeksi Data dengan Prisma Studio
Tampilan antarmuka Prisma Studio (`http://localhost:5555`) untuk memverifikasi struktur dan isi tabel `tasks`.
![Prisma Studio](assets/prisma_studio.png)

#### 4. Pengujian Endpoint CRUD (`/tasks`) ke PostgreSQL
Pengujian endpoint `POST`, `GET`, `PATCH`, dan `DELETE /tasks` yang kini menyimpan data secara permanen di PostgreSQL melalui `PrismaService`.
![CRUD PostgreSQL](assets/crud_postgresql.png)

---

### Struktur File

```
perancangan-pemrograman-be/
├── README.md
├── .env
├── prisma/
│   └── schema.prisma
├── prisma7.config.ts
├── assets/
│   ├── crud_postgresql.png
│   ├── prisma_init.png
│   ├── prisma_migrate.png
│   └── prisma_studio.png
└── src/
    ├── common/
    │   └── filters/
    │       └── http-exception.filter.ts
    ├── prisma/
    │   ├── prisma.module.ts
    │   └── prisma.service.ts
    ├── tasks/
    │   ├── dto/
    │   │   ├── create-task.dto.ts
    │   │   └── update-task.dto.ts
    │   ├── entities/
    │   │   └── task.entity.ts
    │   ├── tasks.controller.ts
    │   ├── tasks.module.ts
    │   └── tasks.service.ts
    ├── app.controller.ts
    ├── app.module.ts
    ├── app.service.ts
    └── main.ts
```

---

### Cara Menjalankan Proyek

1. Pastikan PostgreSQL berjalan di `localhost:5432` dan database `webpro` sudah dibuat.
2. Instal semua dependensi:
   ```bash
   npm install
   ```
3. Jalankan migrasi Prisma dan generate client:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Jalankan server development:
   ```bash
   npm run start:dev
   ```
5. Server berjalan pada `http://localhost:3001` dengan endpoint `/tasks`.
