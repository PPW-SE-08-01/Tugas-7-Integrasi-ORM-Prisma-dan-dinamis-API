# Modul 10 - Basis Data Relasional dan Prisma ORM (PostgreSQL)

Nama: Tony Hendrawan  
NIM: 103122400021  

Proyek ini melanjutkan Task Management REST API dari Modul 9 dengan mengganti penyimpanan data sementara di memori menjadi penyimpanan permanen di basis data relasional PostgreSQL menggunakan Prisma ORM.

Endpoint, DTO, routing, `HttpExceptionFilter`, dan konfigurasi CORS tetap sama seperti Modul 9, sedangkan lapisan layanan (`TasksService`) dihubungkan ke PostgreSQL melalui `PrismaService` dan `PrismaModule`.

## Daftar Endpoint

Base URL: `http://localhost:3001`

- `GET /` : Cek status server (200 OK)
- `GET /tasks` : Mengambil semua data task dari PostgreSQL, diurutkan terbaru (`createdAt desc`) (200 OK)
- `GET /tasks/:id` : Mengambil detail task berdasarkan `id` (200 OK / 404 Not Found)
- `POST /tasks` : Membuat task baru di database (201 Created)
- `PATCH /tasks/:id` : Memperbarui data task berdasarkan `id` (200 OK / 404 Not Found)
- `DELETE /tasks/:id` : Menghapus task berdasarkan `id` (204 No Content / 404 Not Found)

## Cara Menjalankan

1. Pastikan PostgreSQL berjalan dan database `webpro` sudah dibuat, lalu sesuaikan `DATABASE_URL` di `.env` (lihat `.env.example`).
2. Install dependensi dan jalankan migrasi:
   ```bash
   npm install
   npx prisma migrate dev
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run start:dev
   ```
4. (Opsional) Buka Prisma Studio untuk memeriksa isi tabel `tasks`:
   ```bash
   npx prisma studio
   ```

## Screenshot

1. Migrasi Database & Generate Prisma Client (`npx prisma migrate dev --name init`)  
   Membuat file migrasi SQL (`20261220050043_init/migration.sql`), menyinkronkan skema dengan database PostgreSQL `webpro`, dan menghasilkan Prisma Client.

   ![Hasil Migrasi Prisma](docs/migrasi.png)

2. Inspeksi Tabel `Task` di Prisma Studio (`http://localhost:5555`)  
   Menampilkan struktur tabel `tasks` beserta kolom `id`, `title`, `description`, `dueDate`, `priority`, `done`, `createdAt`, dan `updatedAt` yang siap menyimpan data secara permanen.

   ![Tabel Database di Prisma Studio](docs/tabel%20db.png)


Lapisan penyimpanan data Task Management API berhasil dimigrasikan dari in-memory array ke PostgreSQL menggunakan Prisma ORM. Seluruh operasi CRUD berjalan langsung terhadap tabel tasks sehingga data tersimpan permanen dan terstruktur tanpa mengubah kontrak endpoint dari Modul 9.
