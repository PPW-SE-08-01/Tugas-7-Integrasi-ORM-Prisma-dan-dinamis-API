<div align="center">

# LAPORAN PRAKTIKUM PEMROGRAMAN WEB
## TUGAS 7: INTEGRASI ORM PRISMA DAN POSTGRESQL (MODUL 10)
### Implementasi REST API Task Manager Menggunakan PostgreSQL, Prisma Schema, Migrasi, PrismaService, dan TasksService

<br>

<img src="logo.png" width="140" alt="Logo Telkom University Purwokerto">

<br>
<br>

**Disusun Oleh :**

**Muhammad Restu Aditya / 103122400022**  
**SE-08-01**

<br>

**Asisten Praktikum :**  
Abu Abdirrahman Humaid Al-Atsary  
Hamka Zainul Ardhi

<br>

**Dosen Pengampu :**  
Arif Amrulloh, S.Kom., M.Kom.

<br>
<br>

### PROGRAM STUDI S1 SOFTWARE ENGINEERING
### FAKULTAS INFORMATIKA
### TELKOM UNIVERSITY PURWOKERTO
### 2026

</div>

---

## 1. Konfigurasi Prisma dan Perancangan Schema Model Task

![Struktur Prisma dan Schema Model Task](screenshot/struktur-prisma-schema.png)

Pada tugas ini, penyimpanan data sementara berbasis array di memori dari Modul 9 diganti dengan basis data relasional PostgreSQL melalui Prisma ORM agar data task tidak hilang saat server dimulai ulang. Konfigurasi koneksi basis data disimpan melalui variabel `DATABASE_URL` pada berkas `.env` yang dikecualikan dari repository lewat `.gitignore`, sementara templatnya disediakan di `.env.example` sebagai acuan tanpa membocorkan kredensial asli. Di dalam berkas `prisma/schema.prisma`, blok `generator` disiapkan untuk menghasilkan `prisma-client-js` dan blok `datasource` diarahkan ke `postgresql`. Entitas `Task` kemudian diterjemahkan menjadi enum `Priority` serta model `Task` lengkap dengan kolom `id` bertipe UUID otomatis, `title`, `description` dan `dueDate` yang bersifat opsional, `priority` dengan nilai bawaan `medium`, `done` dengan nilai bawaan `false`, `createdAt`, `updatedAt`, serta direktif `@@map("tasks")` agar nama tabel di PostgreSQL menjadi `tasks`.

---

## 2. Migrasi Basis Data dan Generate Prisma Client

![Hasil Migrasi Prisma dan Generate Client](screenshot/migrasi-prisma.png)

Setelah schema selesai ditulis, langkah berikutnya adalah menjalankan migrasi awal menggunakan Prisma Migrate untuk menyinkronkan definisi model dengan struktur tabel pada basis data PostgreSQL `webpro`. Proses ini membuat berkas SQL pada folder `prisma/migrations/` yang membentuk tipe enum `Priority` serta tabel `tasks` beserta constraint primary key pada kolom `id`. Folder `prisma/migrations/` ikut disertakan ke dalam repository Git supaya struktur basis data yang sama dapat direproduksi pada lingkungan lain. Bersamaan dengan proses migrasi tersebut, Prisma juga menghasilkan Prisma Client yang berisi fungsi dan tipe TypeScript sesuai model `Task` sehingga seluruh query dapat diakses secara type-safe di dalam kode aplikasi.

---

## 3. Integrasi PrismaService, PrismaModule, dan TasksService

![Pengujian CRUD API dengan PostgreSQL](screenshot/crud-api-prisma.png)

Agar Prisma Client dapat digunakan mengikuti pola Dependency Injection di NestJS, saya membuat `PrismaService` yang mewarisi `PrismaClient` serta mengimplementasikan `OnModuleInit` dan `OnModuleDestroy` untuk membuka koneksi saat aplikasi dijalankan dan menutupnya saat aplikasi berhenti. `PrismaService` tersebut didaftarkan di dalam `PrismaModule` dengan dekorator `@Global()` lalu diimpor oleh `AppModule` sehingga dapat langsung di-inject ke `TasksService` tanpa mengubah `TasksModule`. Di dalam `TasksService`, seluruh operasi array di memori diganti dengan pemanggilan `this.prisma.task`, mulai dari `findMany` yang mengurutkan data berdasarkan `createdAt` secara menurun, `findUnique` untuk pencarian berdasarkan ID, `create` yang mengonversi `dueDate` menjadi objek `Date`, hingga `update` dan `delete`. Berkas `tasks.controller.ts`, DTO, `HttpExceptionFilter`, dan konfigurasi CORS dari Modul 9 tetap dipertahankan tanpa perubahan karena kontrak endpoint yang digunakan frontend tidak berubah.

---

## 4. Inspeksi Data pada Prisma Studio

![Tampilan Tabel Tasks di Prisma Studio](screenshot/prisma-studio.png)

Untuk memastikan setiap permintaan CRUD dari REST API benar-benar tersimpan secara permanen di PostgreSQL, isi tabel `tasks` diperiksa secara langsung melalui Prisma Studio. Antarmuka ini menampilkan seluruh baris data beserta nilai kolomnya, termasuk UUID yang dibuat otomatis, nilai bawaan `priority` dan `done`, serta stempel waktu `createdAt` dan `updatedAt` yang dikelola langsung oleh Prisma. Dengan pemeriksaan ini, terlihat jelas bahwa penambahan data lewat `POST /tasks`, pembaruan status melalui `PATCH /tasks/:id`, maupun penghapusan lewat `DELETE /tasks/:id` tersinkronisasi langsung dengan basis data.

---

## 5. Penanganan Error Prisma (P2025) dan Validasi

![Pengujian Penanganan Error P2025 dan Validasi](screenshot/error-handling-p2025.png)

Pada operasi `update` dan `remove`, Prisma melempar `PrismaClientKnownRequestError` dengan kode `P2025` apabila baris dengan ID yang diminta tidak ditemukan di tabel `tasks`. Kesalahan tersebut ditangkap dan diterjemahkan menjadi `NotFoundException` agar klien tetap menerima respons `404 Not Found` yang seragam melalui `HttpExceptionFilter` global, sama seperti perilaku pada `findOne`. Sementara itu, `ValidationPipe` global tetap aktif sehingga masukan tidak valid seperti judul kosong pada `POST /tasks` langsung ditolak dengan status `400 Bad Request` sebelum permintaan menyentuh basis data.
