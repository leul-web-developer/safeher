import 'dotenv/config';
import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
  const communities = [
    { name: 'Women in STEM Ethiopia', category: 'STEM', description: 'A cross-campus circle for women exploring science, technology, engineering, and mathematics.' },
    { name: 'Emerging Researchers', category: 'Research', description: 'Connect with peers interested in academic research and responsible collaboration.' },
    { name: 'Women Entrepreneurs', category: 'Entrepreneurship', description: 'Share non-confidential ideas and learn about women-led ventures.' },
  ];
  for (const community of communities) {
    await prisma.community.upsert({ where: { name: community.name }, create: community, update: community });
  }

  const opportunities = [
    { title: 'Women in STEM Postgraduate Scholarship', type: 'Scholarship', provider: 'Example provider', description: 'Illustrative listing for postgraduate study planning. Not verified or accepting applications.', isDemo: true },
    { title: 'Emerging Researchers Fellowship', type: 'Fellowship', provider: 'Example provider', description: 'Illustrative research and leadership listing. Confirm all details with an official provider.', isDemo: true },
    { title: 'Women Leaders Career Internship', type: 'Internship', provider: 'Example provider', description: 'Illustrative career-preparation listing. Not a real vacancy.', isDemo: true },
  ];
  for (const opportunity of opportunities) {
    await prisma.opportunity.upsert({ where: { title: opportunity.title }, create: opportunity, update: opportunity });
  }

  const paths = [
    { title: 'Leadership and public speaking', category: 'Leadership', description: 'Practice communication, confident presentations, and inclusive leadership.' },
    { title: 'Financial literacy', category: 'Finance', description: 'Build practical budgeting, saving, and financial decision-making skills.' },
    { title: 'Digital skills and responsible AI', category: 'Digital skills', description: 'Explore digital fluency, privacy, and responsible use of AI tools.' },
  ];
  for (const path of paths) {
    await prisma.academyPath.upsert({ where: { title: path.title }, create: path, update: path });
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    if (adminPassword.length < 16) throw new Error('SEED_ADMIN_PASSWORD must be at least 16 characters.');
    await prisma.user.upsert({
      where: { email: adminEmail },
      create: {
        email: adminEmail,
        name: 'Institutional administrator',
        passwordHash: await bcrypt.hash(adminPassword, 12),
        role: UserRole.UNIVERSITY_ADMIN,
      },
      update: { role: UserRole.UNIVERSITY_ADMIN },
    });
  }
}

seed()
  .catch((error: unknown) => {
    console.error('Database seeding failed.', error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
