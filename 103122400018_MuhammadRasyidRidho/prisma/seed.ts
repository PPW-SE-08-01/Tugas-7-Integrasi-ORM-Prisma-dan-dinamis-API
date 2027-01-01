// Watermark: NIM: 103122400018 | Nama: Muhammad Rasyid Ridho
import { PrismaClient, Priority } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.task.count();
  if (count > 0) {
    console.log(`Database sudah berisi ${count} tasks, seed dilewati.`);
    return;
  }

  await prisma.task.createMany({
    data: [
      {
        title: 'Setup NestJS & Prisma ORM',
        description: 'Menghubungkan proyek NestJS dari Tugas 6 ke PostgreSQL menggunakan Prisma.',
        priority: Priority.high,
        done: true,
      },
      {
        title: 'Buat Dinamis Query API',
        description: 'Menambahkan filter search, priority, done, dan sorting pada GET /tasks.',
        priority: Priority.medium,
        done: false,
      },
      {
        title: 'Uji Data di Prisma Studio',
        description: 'Membuka Prisma Studio untuk memantau dan mengelola tabel Task secara visual.',
        priority: Priority.low,
        done: false,
      },
    ],
  });

  console.log('Seed berhasil ditambahkan.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
