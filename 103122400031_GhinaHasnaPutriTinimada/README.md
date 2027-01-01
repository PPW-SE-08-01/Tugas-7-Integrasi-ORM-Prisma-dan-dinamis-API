# RuangTugas — Ghina Hasna Putri Tinimada

**NIM:** 103122400031  
**Praktikum:** Perancangan dan Pemrograman Web — Modul 10

RuangTugas adalah aplikasi sederhana untuk mencatat tugas kuliah. Pengguna dapat menambah tugas, melihat daftar tugas, mengubah status selesai, dan menghapus tugas.

## Teknologi
- Frontend: React + Vite
- Backend: NestJS REST API
- Database: MySQL
- ORM: Prisma

## Fitur
- Menampilkan semua tugas dan detail satu tugas
- Menambah tugas dengan nama, deskripsi, prioritas, dan tenggat
- Mengubah data tugas dan status selesai
- Menghapus tugas
- Validasi input serta penanganan error API

## Menjalankan backend
1. Install Node.js dan MySQL (misalnya XAMPP).
2. Buat database bernama `ruangtugas_db`.
3. Buat file `.env` di root backend, isi:
   `DATABASE_URL="mysql://root:@localhost:3306/ruangtugas_db"`
4. Jalankan:
   `npm install`
   `npx prisma generate`
   `npx prisma migrate dev --name init`
   `npm run start:dev`
Backend berjalan di `http://localhost:3001`.

## Menjalankan frontend
Buka terminal di folder `frontend`, lalu:
`npm install`
`npm run dev`
Frontend berjalan di `http://localhost:5173`.

## Endpoint
- `GET /tasks` — semua tugas
- `GET /tasks/:id` — detail tugas
- `POST /tasks` — tambah tugas
- `PATCH /tasks/:id` — ubah tugas
- `DELETE /tasks/:id` — hapus tugas

Catatan: file `.env` berisi konfigurasi lokal dan tidak disertakan. Sesuaikan username/password MySQL di komputer masing-masing.
