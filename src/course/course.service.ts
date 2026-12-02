import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccessService } from '../common/access/access.service';
import type { AuthUser } from '../common/types/auth-user';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { EnrollStudentsDto } from './dto/enroll-students.dto';
import { MoveEnrollmentDto } from './dto/move-enrollment.dto';

@Injectable()
export class CourseService {
  constructor(
    private prisma: PrismaService,
    private access: AccessService,
  ) {}

  private async findManagerId(username: string) {
    const manager = await this.prisma.user.findUnique({ where: { username } });
    if (!manager) throw new NotFoundException('Manager not found!');
    if (manager.role !== 'manager')
      throw new BadRequestException("User isn't a manager!");
    return manager.id;
  }

  async createCourse(dto: CreateCourseDto) {
    const { managerUsername, ...data } = dto;
    const managerId = managerUsername
      ? await this.findManagerId(managerUsername)
      : undefined;
    return this.prisma.course.create({ data: { ...data, managerId } });
  }

  async listCourses(user: AuthUser) {
    return this.prisma.course.findMany({
      where: user.role === 'manager' ? { managerId: user.id } : undefined,
      include: {
        manager: { select: { id: true, name: true } },
        _count: { select: { halaqat: true, enrollments: true } },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async getCourse(user: AuthUser, courseId: string) {
    await this.access.assertCourseManager(user, courseId);
    return this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        manager: { select: { id: true, name: true } },
        halaqat: {
          include: {
            teacher: { select: { id: true, name: true } },
            _count: { select: { enrollments: true } },
          },
        },
      },
    });
  }

  async updateCourse(user: AuthUser, courseId: string, dto: UpdateCourseDto) {
    await this.access.assertCourseManager(user, courseId);
    return this.prisma.course.update({ where: { id: courseId }, data: dto });
  }

  async assignManager(courseId: string, managerUsername: string) {
    const managerId = await this.findManagerId(managerUsername);
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course) throw new NotFoundException('Course not found!');
    return this.prisma.course.update({
      where: { id: courseId },
      data: { managerId },
    });
  }

  async enrollStudents(
    user: AuthUser,
    courseId: string,
    dto: EnrollStudentsDto,
  ) {
    await this.access.assertCourseManager(user, courseId);
    await this.assertHalaqaInCourse(dto.halaqaId, courseId);

    const students = await this.prisma.student.findMany({
      where: { user: { username: { in: dto.studentUsernames } } },
      include: { enrollments: { where: { courseId } } },
    });
    if (students.length !== new Set(dto.studentUsernames).size)
      throw new BadRequestException(
        'One or more usernames are invalid or do not belong to a student account',
      );
    const alreadyEnrolled = students.filter((s) => s.enrollments.length > 0);
    if (alreadyEnrolled.length)
      throw new ConflictException(
        `Already enrolled in this course: ${alreadyEnrolled.map((s) => s.name).join(', ')}`,
      );

    return this.prisma.enrollment.createMany({
      data: students.map((s) => ({
        studentId: s.id,
        courseId,
        halaqaId: dto.halaqaId,
      })),
    });
  }

  async listEnrollments(user: AuthUser, courseId: string) {
    await this.access.assertCourseManager(user, courseId);
    return this.prisma.enrollment.findMany({
      where: { courseId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            birthYear: true,
            user: { select: { username: true } },
            parent: { select: { id: true, name: true, phone: true } },
          },
        },
        halaqa: { select: { id: true, name: true } },
      },
      orderBy: { totalPoints: 'desc' },
    });
  }

  async moveEnrollment(
    user: AuthUser,
    enrollmentId: string,
    dto: MoveEnrollmentDto,
  ) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id: enrollmentId },
    });
    if (!enrollment) throw new NotFoundException('Enrollment not found!');
    await this.access.assertCourseManager(user, enrollment.courseId);
    await this.assertHalaqaInCourse(dto.halaqaId, enrollment.courseId);
    return this.prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { halaqaId: dto.halaqaId },
    });
  }

  async removeEnrollment(user: AuthUser, enrollmentId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id: enrollmentId },
    });
    if (!enrollment) throw new NotFoundException('Enrollment not found!');
    await this.access.assertCourseManager(user, enrollment.courseId);
    return this.prisma.enrollment.delete({ where: { id: enrollmentId } });
  }

  private async assertHalaqaInCourse(halaqaId: string, courseId: string) {
    const halaqa = await this.prisma.halaqa.findUnique({
      where: { id: halaqaId },
    });
    if (!halaqa || halaqa.courseId !== courseId)
      throw new BadRequestException('Halaqa does not belong to this course');
  }
}
