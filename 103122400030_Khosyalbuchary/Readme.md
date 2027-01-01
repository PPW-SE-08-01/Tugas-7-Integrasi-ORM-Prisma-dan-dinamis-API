# Modul 10 - Basis Data Relasional dan Prisma ORM (PostgreSQL)

**Nama:** Khosy Al Buchary  
**NIM:** 103122400030  
**Kelas:** SE 08-01  

Proyek ini melanjutkan Task Management REST API dari Modul 9 dengan mengganti penyimpanan data sementara di memori menjadi penyimpanan permanen di basis data relasional **PostgreSQL (Supabase)** menggunakan **Prisma ORM**.

Endpoint, DTO, routing, `HttpExceptionFilter`, dan konfigurasi CORS tetap sama seperti Modul 9, sedangkan lapisan layanan (`TasksService`) dihubungkan ke PostgreSQL melalui `PrismaService` dan `PrismaModule`.

## Daftar Endpoint
Base URL: `http://localhost:3001`

* `GET /` : Cek status server (`200 OK`)
* `GET /tasks` : Mengambil semua data task dari PostgreSQL, diurutkan terbaru (`createdAt desc`) (`200 OK`)
* `GET /tasks/:id` : Mengambil detail task berdasarkan id (`200 OK` / `404 Not Found`)
* `POST /tasks` : Membuat task baru di database (`201 Created`)
* `PATCH /tasks/:id` : Memperbarui data task berdasarkan id (`200 OK` / `404 Not Found`)
* `DELETE /tasks/:id` : Menghapus task berdasarkan id (`204 No Content` / `404 Not Found`)

## Cara Menjalankan
1. Sesuaikan `DATABASE_URL` dan `DIRECT_URL` di file `.env` dengan kredensial PostgreSQL Supabase (lihat `.env.example`).
2. Install dependensi dan jalankan migrasi:
   ```bash
   npm install
   npx prisma migrate dev
