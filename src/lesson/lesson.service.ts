import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccessService } from '../common/access/access.service';
import type { AuthUser } from '../common/types/auth-user';
import { createLessonDto } from './dto/create-lesson.dto';

@Injectable()
export class LessonService {
  constructor(
    private prisma: PrismaService,
    private access: AccessService,
  ) {}

  private async assertSubjectStaff(user: AuthUser, subjectId: string) {
    const subject = await this.prisma.subject.findUnique({
      where: { id: subjectId },
    });
    if (!subject) throw new NotFoundException('Subject not found!');
    await this.access.assertHalaqaStaff(user, subject.halaqaId);
    return subject;
  }

  async createLesson(user: AuthUser, dto: createLessonDto) {
    await this.assertSubjectStaff(user, dto.subjectId);
    return this.prisma.lesson.create({
      data: { ...dto, isPublished: false },
    });
  }

  async publishLesson(user: AuthUser, lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
    });
    if (!lesson) throw new NotFoundException('Lesson not found!');
    await this.assertSubjectStaff(user, lesson.subjectId);
    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: { isPublished: true },
    });
  }

  async findPublishedLessonBySubject(subjectId: string) {
    return this.prisma.lesson.findMany({
      where: { subjectId, isPublished: true },
      include: {
        file: { select: { id: true, originalName: true, mimeType: true } },
      },
      orderBy: { order: 'asc' },
    });
  }
}
