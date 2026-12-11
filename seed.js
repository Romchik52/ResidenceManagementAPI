import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';

async function main() {
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin12345!';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: 'admin@residence.local' },
    update: {},
    create: {
      name: 'Администратор',
      email: 'admin@residence.local',
      passwordHash,
      role: 'ADMIN'
    }
  });

  const rooms = [
    { number: '101', capacity: 2 },
    { number: '102', capacity: 2 },
    { number: '201', capacity: 3 },
    { number: '202', capacity: 3 }
  ];

  for (const room of rooms) {
    await prisma.room.upsert({
      where: { number: room.number },
      update: {},
      create: room
    });
  }

  console.log('Тестовый администратор и комнаты добавлены.');
  console.log('Admin email: admin@residence.local');
  console.log('Admin password: задаётся через ADMIN_PASSWORD в .env; если не задан, используется Admin12345!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
