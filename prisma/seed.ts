import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '../generated/prisma/client';
import * as bcrypt from 'bcrypt';

/**
 * Seeds the admin account. Set SEED_DEMO=true to also create a demo
 * course with a manager, teacher, halaqa, parent and student
 * (all demo accounts use the password "demo1234").
 */
async function main() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });
  const prisma = new PrismaClient({ adapter });

  const upsertUser = async (
    username: string,
    name: string,
    role: Role,
    password: string,
  ) =>
    prisma.user.upsert({
      where: { username },
      update: {},
      create: {
        name,
        username,
        role,
        passwordHash: await bcrypt.hash(password, 10),
      },
    });

  const admin = await upsertUser('admin', 'Super Admin', 'admin', 'admin123');
  console.log('Admin created', admin.username);

  if (process.env.SEED_DEMO === 'true') {
    const manager = await upsertUser('manager', 'مدير الدورة', 'manager', 'demo1234');
    const teacher = await upsertUser('teacher', 'أستاذ الحلقة', 'teacher', 'demo1234');
    const parent = await upsertUser('parent', 'ولي الأمر', 'parent', 'demo1234');
    const studentUser = await upsertUser('student', 'طالب تجريبي', 'student', 'demo1234');

    const student = await prisma.student.upsert({
      where: { userId: studentUser.id },
      update: {},
      create: {
        userId: studentUser.id,
        parentId: parent.id,
        name: studentUser.name,
        birthYear: 2014,
      },
    });

    let course = await prisma.course.findFirst({ where: { name: 'دورة تجريبية' } });
    course ??= await prisma.course.create({
      data: { name: 'دورة تجريبية', startDate: new Date(), managerId: manager.id },
    });

    let halaqa = await prisma.halaqa.findFirst({ where: { courseId: course.id } });
    halaqa ??= await prisma.halaqa.create({
      data: { courseId: course.id, teacherId: teacher.id, name: 'حلقة أبي بكر' },
    });

    await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId: student.id, courseId: course.id } },
      update: {},
      create: { studentId: student.id, courseId: course.id, halaqaId: halaqa.id },
    });
    console.log('Demo data created');
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
