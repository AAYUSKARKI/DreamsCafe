import { prisma } from '@/common/lib/prisma';
import * as bcrypt from 'bcrypt';
import { Role } from '@/generated/prisma/enums';
async function seedUsers() {
  console.log('--- Seeding Users ---');

  // 1. Define common password for testing
  const saltRounds = 10;
  const commonPassword = 'Password123!'; 
  const hashedPassword = await bcrypt.hash(commonPassword, saltRounds);

  // 2. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dreamscafe.com' },
    update: {},
    create: {
      name: 'Dreams Admin',
      email: 'admin@dreamscafe.com',
      password: hashedPassword,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  // 3. Create Cashier
  const cashier = await prisma.user.upsert({
    where: { email: 'cashier@dreamscafe.com' },
    update: {},
    create: {
      name: 'Main Counter',
      email: 'cashier@dreamscafe.com',
      password: hashedPassword,
      role: Role.CASHIER,
      isActive: true,
    },
  });

  // 4. Create a regular Customer (User)
  const user = await prisma.user.upsert({
    where: { email: 'customer@test.com' },
    update: {},
    create: {
      name: 'Aayush Karki',
      email: 'customer@test.com',
      password: hashedPassword,
      role: Role.USER,
      isActive: true,
    },
  });

  console.log('✅ Users Seeded:');
  console.log(`- Admin: admin@dreamscafe.com / ${commonPassword}`);
  console.log(`- Cashier: cashier@dreamscafe.com / ${commonPassword}`);
  console.log(`- User: customer@test.com / ${commonPassword}`);
}

// Call this inside your main seed function
seedUsers();