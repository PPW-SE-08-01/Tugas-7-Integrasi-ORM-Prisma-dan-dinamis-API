# Tugas 7 — Modul 10: Implementasi REST API + PostgreSQL + ORM (Prisma)

**Nama:** Aradea Satria Permana  
**NIM:** 103122400014  
**Mata Kuliah:** Perancangan dan Pemrograman Web  

Proyek ini mengimplementasikan **REST API Task Manager** menggunakan **NestJS**, **PostgreSQL**, dan **Prisma ORM** sesuai Modul 10, dilengkapi aplikasi **Frontend Task Manager** berbasis **React + Vite + TypeScript**.

## Struktur Proyek

```text
103122400014_AradeaSatriaPermana/
├── frontend/                  # Frontend React + Vite + TypeScript (port 5173)
│   └── src/
│       ├── components/        # TaskForm, TaskItem
│       ├── lib/api.ts         # Klien HTTP ke backend http://localhost:3001
│       └── types/task.ts      # Kontrak tipe data Task & Priority
├── prisma/
│   ├── migrations/            # Riwayat migrasi SQL (enum Priority & tabel tasks)
│   └── schema.prisma          # Definisi datasource PostgreSQL & model Task
├── src/
│   ├── common/filters/        # HttpExceptionFilter global
│   ├── prisma/                # PrismaService & PrismaModule (@Global)
│   ├── tasks/                 # Controller, Service (Prisma), DTO, Entity, Module
│   ├── app.module.ts
│   └── main.ts                # Port 3001, CORS, ValidationPipe, ExceptionFilter
├── .env.example               # Template konfigurasi DATABASE_URL
├── requests.http              # Pengujian endpoint untuk VS Code REST Client
└── package.json
```

## Prasyarat

- **Node.js** LTS (v20+) dan **npm**
- **PostgreSQL** berjalan di `localhost:5432` dengan database bernama `webpro`

## Cara Menjalankan

### 1. Siapkan Database PostgreSQL

Buat database kosong bernama `webpro` di PostgreSQL (misalnya melalui pgAdmin 4 atau `psql`):

```sql
CREATE DATABASE webpro;
```

### 2. Konfigurasi Environment Variable

Salin `.env.example` menjadi `.env` dan sesuaikan kredensial PostgreSQL Anda:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/webpro?schema=public"
```

### 3. Jalankan Migrasi Prisma & Backend NestJS

```bash
npm install
npx prisma migrate dev --name init
npm run start:dev
```

Server backend akan berjalan di `http://localhost:3001`.

Untuk memeriksa isi tabel secara visual melalui Prisma Studio (`http://localhost:5555`):

```bash
npx prisma studio
```

### 4. Jalankan Frontend React + Vite

Di terminal terpisah:

```bash
cd frontend
npm install
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`.

## Daftar Endpoint REST API

| Method | Endpoint      | Deskripsi                                             | Status Sukses |
| ------ | ------------- | ----------------------------------------------------- | ------------- |
| GET    | `/tasks`      | Mengambil seluruh task (urut `createdAt` terbaru)     | `200 OK`      |
| GET    | `/tasks/:id`  | Mengambil satu task berdasarkan UUID (`404` jika tidak ada) | `200 OK` |
| POST   | `/tasks`      | Membuat task baru dengan validasi DTO                 | `201 Created` |
| PATCH  | `/tasks/:id`  | Memperbarui sebagian field task (`done`, `title`, dll.) | `200 OK`    |
| DELETE | `/tasks/:id`  | Menghapus task berdasarkan UUID                       | `204 No Content` |

Contoh request pengujian lengkap tersedia pada file [`requests.http`](./requests.http).
