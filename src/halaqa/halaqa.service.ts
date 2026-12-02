import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccessService } from '../common/access/access.service';
import type { AuthUser } from '../common/types/auth-user';
import { CreateHalaqaDto } from './dto/create-halaqa.dto';
import { UpdateHalaqaDto } from './dto/update-halaqa.dto';

@Injectable()
export class HalaqaService {
  constructor(
    private prisma: PrismaService,
    private access: AccessService,
  ) {}

  private async findTeacherId(username: string) {
    const teacher = await this.prisma.user.findUnique({ where: { username } });
    if (!teacher) throw new NotFoundException('Teacher not found!');
    if (teacher.role !== 'teacher')
      throw new BadRequestException("User isn't a teacher!");
    return teacher.id;
  }

  async createHalaqa(user: AuthUser, dto: CreateHalaqaDto) {
    await this.access.assertCourseManager(user, dto.courseId);
    const teacherId = await this.findTeacherId(dto.teacherUsername);
    return this.prisma.halaqa.create({
      data: {
        courseId: dto.courseId,
        name: dto.name,
        teacherId,
        scheduleNote: dto.scheduleNote,
      },
    });
  }

  /** Teachers see their own halaqat, managers their courses' halaqat. */
  async listHalaqat(user: AuthUser, courseId?: string) {
    return this.prisma.halaqa.findMany({
      where: {
        courseId,
        ...(user.role === 'teacher' && { teacherId: user.id }),
        ...(user.role === 'manager' && { course: { managerId: user.id } }),
      },
      include: {
        course: { select: { id: true, name: true, isActive: true } },
        teacher: { select: { id: true, name: true } },
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getHalaqa(user: AuthUser, halaqaId: string) {
    await this.access.assertHalaqaStaff(user, halaqaId);
    return this.prisma.halaqa.findUnique({
      where: { id: halaqaId },
      include: {
        course: { select: { id: true, name: true } },
        teacher: { select: { id: true, name: true } },
        enrollments: {
          include: {
            student: {
              select: {
                id: true,
                name: true,
                birthYear: true,
                photoUrl: true,
              },
            },
          },
          orderBy: { totalPoints: 'desc' },
        },
        subjects: { where: { isActive: true } },
      },
    });
  }

  async updateHalaqa(user: AuthUser, halaqaId: string, dto: UpdateHalaqaDto) {
    const halaqa = await this.prisma.halaqa.findUnique({
      where: { id: halaqaId },
    });
    if (!halaqa) throw new NotFoundException('Halaqa not found!');
    await this.access.assertCourseManager(user, halaqa.courseId);
    const teacherId = dto.teacherUsername
      ? await this.findTeacherId(dto.teacherUsername)
      : undefined;
    return this.prisma.halaqa.update({
      where: { id: halaqaId },
      data: {
        name: dto.name,
        scheduleNote: dto.scheduleNote,
        teacherId,
      },
    });
  }

  async deleteHalaqa(user: AuthUser, halaqaId: string) {
    const halaqa = await this.prisma.halaqa.findUnique({
      where: { id: halaqaId },
      include: { _count: { select: { enrollments: true } } },
    });
    if (!halaqa) throw new NotFoundException('Halaqa not found!');
    await this.access.assertCourseManager(user, halaqa.courseId);
    if (halaqa._count.enrollments > 0)
      throw new BadRequestException(
        'Move or remove the students of this halaqa before deleting it',
      );
    return this.prisma.halaqa.delete({ where: { id: halaqaId } });
  }
}
