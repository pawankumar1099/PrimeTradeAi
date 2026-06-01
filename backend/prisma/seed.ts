import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin123!', 12);
  const userPasswordHash = await bcrypt.hash('User12345!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@primetrade.ai' },
    update: {
      name: 'Prime Admin',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
    create: {
      name: 'Prime Admin',
      email: 'admin@primetrade.ai',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@primetrade.ai' },
    update: {
      name: 'Prime User',
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
    create: {
      name: 'Prime User',
      email: 'user@primetrade.ai',
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });

  await prisma.task.upsert({
    where: { id: 'seed-task-1' },
    update: {},
    create: {
      id: 'seed-task-1',
      title: 'Review onboarding checklist',
      description: 'Starter task for the seeded user account.',
      status: 'IN_PROGRESS',
      ownerId: user.id,
    },
  });

  await prisma.task.upsert({
    where: { id: 'seed-task-2' },
    update: {},
    create: {
      id: 'seed-task-2',
      title: 'Validate admin dashboard access',
      description: 'Starter task for the seeded admin account.',
      status: 'PENDING',
      ownerId: admin.id,
    },
  });

  console.log('Seed complete');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });