import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import type { Role } from '../../generated/prisma/client';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { AssignParentDto } from './dto/assign-parent.dto';

const publicUserSelect = {
  id: true,
  name: true,
  username: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private async checkUsernameExists(username: string) {
    const existing = await this.prisma.user.findUnique({
      where: { username },
    });
    if (existing) throw new ConflictException('Username already Exists!');
  }

  private async findParentIdByUsername(username: string) {
    const parent = await this.prisma.user.findUnique({ where: { username } });
    if (!parent) throw new NotFoundException('Parent not found!');
    if (parent.role !== 'parent')
      throw new BadRequestException('Provided user is not a parent!');
    return parent.id;
  }

  /** Creates a manager, teacher or parent account. */
  async createAccount(
    role: Extract<Role, 'manager' | 'teacher' | 'parent'>,
    dto: CreateAccountDto,
  ) {
    await this.checkUsernameExists(dto.username);
    const passwordHash = await bcrypt.hash(dto.password, 10);
    return this.prisma.user.create({
      data: {
        name: dto.name,
        username: dto.username,
        email: dto.email,
        phone: dto.phone,
        passwordHash,
        role,
      },
      select: publicUserSelect,
    });
  }

  async createStudent(dto: CreateStudentDto) {
    await this.checkUsernameExists(dto.username);
    const parentId = dto.parentUsername
      ? await this.findParentIdByUsername(dto.parentUsername)
      : undefined;
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const { user, student } = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: dto.name,
          username: dto.username,
          passwordHash,
          role: 'student',
        },
      });
      const student = await tx.student.create({
        data: {
          userId: user.id,
          parentId,
          name: dto.name,
          birthYear: dto.birthYear,
        },
      });
      return { user, student };
    });
    return {
      id: user.id,
      studentId: student.id,
      name: user.name,
      username: user.username,
      role: user.role,
      birthYear: student.birthYear,
      parentId: student.parentId,
      createdAt: user.createdAt,
    };
  }

  async assignParent(studentUserId: string, dto: AssignParentDto) {
    const student = await this.prisma.student.findUnique({
      where: { userId: studentUserId },
    });
    if (!student) throw new NotFoundException('Student not found!');
    const parentId = await this.findParentIdByUsername(dto.parentUsername);
    await this.prisma.student.update({
      where: { userId: studentUserId },
      data: { parentId },
    });
    return { message: 'Parent assigned successfully' };
  }

  async getAllUsers(role?: Role) {
    return this.prisma.user.findMany({
      where: role ? { role } : undefined,
      select: publicUserSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        ...publicUserSelect,
        studentProfile: {
          select: {
            id: true,
            birthYear: true,
            parentId: true,
            photoUrl: true,
            enrollments: {
              select: {
                id: true,
                courseId: true,
                halaqaId: true,
                totalPoints: true,
              },
            },
          },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async resetPassword(userId: string, dto: ResetPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new NotFoundException('User not found!');
    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    return { message: 'Password reset successfully' };
  }

  async toggleActive(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found!');
    await this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
    });
    return {
      message: `User ${user.isActive ? 'deactivated' : 'activated'} successfully!`,
    };
  }
}
