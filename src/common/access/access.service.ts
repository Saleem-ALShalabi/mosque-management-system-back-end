import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthUser } from '../types/auth-user';

/**
 * Centralised ownership checks. Admin always passes.
 * - manager: only the courses they manage
 * - teacher: only their own halaqat
 * - parent: only their own children
 * - student: only themselves
 */
@Injectable()
export class AccessService {
  constructor(private prisma: PrismaService) {}

  async assertCourseManager(user: AuthUser, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course) throw new NotFoundException('Course not found!');
    if (user.role === 'admin') return course;
    if (user.role === 'manager' && course.managerId === user.id) return course;
    throw new ForbiddenException('You do not manage this course');
  }

  /** Teacher of the halaqa, or manager of its course, or admin. */
  async assertHalaqaStaff(user: AuthUser, halaqaId: string) {
    const halaqa = await this.prisma.halaqa.findUnique({
      where: { id: halaqaId },
      include: { course: true },
    });
    if (!halaqa) throw new NotFoundException('Halaqa not found!');
    if (user.role === 'admin') return halaqa;
    if (user.role === 'teacher' && halaqa.teacherId === user.id) return halaqa;
    if (user.role === 'manager' && halaqa.course.managerId === user.id)
      return halaqa;
    throw new ForbiddenException('You do not have access to this halaqa');
  }

  /** Staff of the enrollment's halaqa. */
  async assertEnrollmentStaff(user: AuthUser, enrollmentId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id: enrollmentId },
    });
    if (!enrollment) throw new NotFoundException('Enrollment not found!');
    await this.assertHalaqaStaff(user, enrollment.halaqaId);
    return enrollment;
  }

  /** Anyone allowed to read a student's data. */
  async assertCanViewStudent(user: AuthUser, studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        enrollments: { include: { halaqa: { include: { course: true } } } },
      },
    });
    if (!student) throw new NotFoundException('Student not found!');
    switch (user.role) {
      case 'admin':
        return student;
      case 'parent':
        if (student.parentId === user.id) return student;
        break;
      case 'student':
        if (student.userId === user.id) return student;
        break;
      case 'teacher':
        if (student.enrollments.some((e) => e.halaqa.teacherId === user.id))
          return student;
        break;
      case 'manager':
        if (
          student.enrollments.some((e) => e.halaqa.course.managerId === user.id)
        )
          return student;
        break;
    }
    throw new ForbiddenException('You do not have access to this student');
  }
}
