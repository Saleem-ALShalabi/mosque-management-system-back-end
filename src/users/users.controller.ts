import {
  Body,
  Controller,
  UseGuards,
  Post,
  Get,
  Param,
  Patch,
  Query,
  ParseEnumPipe,
  ParseUUIDPipe,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role } from '../../generated/prisma/client';
import { UsersService } from './users.service';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { AssignParentDto } from './dto/assign-parent.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('users')
export class UsersController {
  constructor(private userService: UsersService) {}

  @Post('manager')
  createManager(@Body() dto: CreateAccountDto) {
    return this.userService.createAccount('manager', dto);
  }

  @Post('teacher')
  createTeacher(@Body() dto: CreateAccountDto) {
    return this.userService.createAccount('teacher', dto);
  }

  @Roles('admin', 'manager')
  @Post('parent')
  createParent(@Body() dto: CreateAccountDto) {
    return this.userService.createAccount('parent', dto);
  }

  @Roles('admin', 'manager')
  @Post('student')
  createStudent(@Body() dto: CreateStudentDto) {
    return this.userService.createStudent(dto);
  }

  @Roles('admin', 'manager')
  @Patch(':id/assign-parent')
  assignParent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignParentDto,
  ) {
    return this.userService.assignParent(id, dto);
  }

  @Roles('admin', 'manager')
  @Get()
  getAllUsers(
    @Query('role', new ParseEnumPipe(Role, { optional: true })) role?: Role,
  ) {
    return this.userService.getAllUsers(role);
  }

  @Get(':id')
  getUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.userService.getUserById(id);
  }

  @Patch(':id/reset-password')
  resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResetPasswordDto,
  ) {
    return this.userService.resetPassword(id, dto);
  }

  @Patch(':id/toggle-active')
  toggleActive(@Param('id', ParseUUIDPipe) id: string) {
    return this.userService.toggleActive(id);
  }
}
