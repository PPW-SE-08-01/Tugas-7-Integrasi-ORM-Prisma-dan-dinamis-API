# Modul 10: REST API + PostgreSQL + Prisma 7

1. Buat database kosong `webpro` di PostgreSQL (lewat pgAdmin).
2. Salin `.env.example` menjadi `.env`, sesuaikan password PostgreSQL.
3. Jalankan:

```
npm install
npx prisma migrate dev
npx prisma generate
npm run start:dev
```

API berjalan di http://localhost:3001/tasks. `npx prisma studio` untuk melihat isi tabel.

## Perbedaan dengan kode di modul

Prisma 7.10.0 tidak lagi mendukung sebagian kode yang tertulis di modul:

- `schema.prisma`: baris `url = env("DATABASE_URL")` dihapus; URL dibaca dari `prisma7.config.ts`.
- `prisma.service.ts`: memakai driver adapter `@prisma/adapter-pg`, dan memuat `.env` lewat `dotenv`.
- `prisma generate` dijalankan sendiri (Prisma 7 tidak otomatis setelah migrasi).
- `tsconfig.build.json`: `prisma7.config.ts` dikecualikan agar hasil build tetap `dist/main.js`.
- `app.module.ts`: `AuthModule` belum dimasukkan karena baru dibuat di Modul 11.
