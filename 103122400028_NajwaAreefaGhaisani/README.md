# Tugas 7 Praktikum Perancangan dan Pemrograman Backend - Integrasi ORM Prisma dan Dinamis API

- Nama: Najwa Areefa Ghaisani
- NIM: 103122400028

## Deskripsi Tugas

Pada tugas praktikum ini, aku mengembangkan REST API untuk mengelola daftar tugas (*tasks*) menggunakan NestJS, TypeScript, Prisma ORM, dan PostgreSQL.

API menyediakan operasi untuk menambahkan tugas, melihat daftar atau detail tugas, memperbarui tugas, dan menghapus tugas. Data disimpan di database PostgreSQL sehingga tetap tersedia setelah server dimulai ulang. Prisma digunakan untuk mengakses database berdasarkan model `Task`.

## Fitur & Implementasi HTTP Method

### GET: Mengambil Data

1. `GET /tasks` mengambil semua tugas dan mengurutkannya dari yang terbaru.
2. `GET /tasks/:id` mengambil detail tugas berdasarkan ID.

### POST: Menambahkan Data

1. `POST /tasks` membuat tugas dari data JSON yang dikirim.
2. ID unik, status awal `false`, serta waktu pembuatan dan pembaruan diatur oleh Prisma.
3. Prioritas diisi `medium` jika tidak ditentukan.

### PATCH: Memperbarui Data

1. `PATCH /tasks/:id` memperbarui sebagian data tugas berdasarkan ID.
2. Status tugas dapat diubah melalui properti `done`.
3. Waktu `updatedAt` diperbarui saat data tugas diubah.

### DELETE: Menghapus Data

1. `DELETE /tasks/:id` menghapus tugas berdasarkan ID.
2. Jika berhasil, API mengirim respons `204 No Content`.

## Validasi & Penanganan Error

- Judul wajib berupa teks dengan panjang 1–200 karakter.
- Deskripsi bersifat opsional dan maksimal 2.000 karakter.
- `dueDate` bersifat opsional dan harus berupa tanggal yang valid.
- Prioritas hanya menerima `low`, `medium`, atau `high`.
- Properti yang tidak dikenal akan ditolak.
- Jika tugas dengan ID yang diminta tidak ditemukan, API mengirim status `404`.

Validasi dilakukan menggunakan DTO dan `class-validator`. Error HTTP ditangani oleh filter khusus dengan respons yang memuat status, path, waktu, dan pesan error.

## Struktur Project

```text
103122400028_NajwaAreefaGhaisani/
├── prisma/
│   ├── migrations/                     # Migrasi database
│   └── schema.prisma                   # Model Task dan enum Priority
├── src/
│   ├── common/
│   │   └── filters/
│   │       └── http-exception.filter.ts # Format respons error
│   ├── prisma/
│   │   ├── prisma.module.ts            # Modul Prisma
│   │   └── prisma.services.ts          # Koneksi Prisma ke PostgreSQL
│   ├── tasks/
│   │   ├── dto/                        # Validasi data masuk
│   │   ├── entities/
│   │   │   └── task.entity.ts          # Tipe data tugas
│   │   ├── tasks.controller.ts         # Endpoint HTTP
│   │   ├── tasks.service.ts            # Logika CRUD dengan Prisma
│   │   └── tasks.module.ts             # Modul fitur tugas
│   ├── app.module.ts                   # Modul utama aplikasi
│   └── main.ts                         # Konfigurasi validasi dan server
├── test/                               # Pengujian end-to-end
├── package.json                        # Script dan dependency
└── prisma7.config.ts                   # Konfigurasi Prisma
```

## Cara Menjalankan Project

1. Pastikan Node.js, npm, dan PostgreSQL sudah terpasang.
2. Buka terminal di folder `103122400028_NajwaAreefaGhaisani`.
3. Install dependency:

   ```bash
   npm install
   ```

4. Buat database PostgreSQL, lalu buat file `.env` di folder project dan isi URL koneksinya:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/NAMA_DATABASE?schema=public"
   ```

   Sesuaikan `USER`, `PASSWORD`, dan `NAMA_DATABASE` dengan konfigurasi PostgreSQL lokal.

5. Terapkan migrasi database yang tersedia dan buat Prisma Client:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

6. Jalankan server dalam mode development:

   ```bash
   npm run start:dev
   ```

Server berjalan di `http://localhost:3000`. Endpoint dapat dicoba menggunakan Postman, Insomnia, atau `curl`.

## Menjalankan Pengujian

```bash
npm test            # Pengujian unit
npm run test:e2e    # Pengujian end-to-end
```

## Contoh Request

Membuat tugas:

```http
POST http://localhost:3000/tasks
Content-Type: application/json

{
  "title": "Belajar Prisma",
  "description": "Mengintegrasikan Prisma dengan REST API",
  "dueDate": "2026-12-31",
  "priority": "medium"
}
```

Memperbarui status tugas:

```http
PATCH http://localhost:3000/tasks/ID_TUGAS
Content-Type: application/json

{
  "done": true
}
```
