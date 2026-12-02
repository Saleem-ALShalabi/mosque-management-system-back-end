import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccessService } from '../common/access/access.service';
import type { AuthUser } from '../common/types/auth-user';
import { createSubjectDto } from './dto/create-subject.dto';
import { updateSubjectDto } from './dto/update-subject.dto';

@Injectable()
export class SubjectService {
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

  async createSubject(user: AuthUser, dto: createSubjectDto) {
    await this.access.assertHalaqaStaff(user, dto.halaqaId);
    return this.prisma.subject.create({ data: dto });
  }

  async listSubjects(user: AuthUser, halaqaId: string) {
    await this.access.assertHalaqaStaff(user, halaqaId);
    return this.prisma.subject.findMany({
      where: { halaqaId },
      orderBy: { startDate: 'desc' },
    });
  }

  async changeSubjectById(
    user: AuthUser,
    subjectId: string,
    dto: updateSubjectDto,
  ) {
    await this.assertSubjectStaff(user, subjectId);
    return this.prisma.subject.update({
      where: { id: subjectId },
      data: dto,
    });
  }

  async endSubject(user: AuthUser, subjectId: string) {
    await this.assertSubjectStaff(user, subjectId);
    return this.prisma.subject.update({
      where: { id: subjectId },
      data: { endDate: new Date(), isActive: false },
    });
  }
}
