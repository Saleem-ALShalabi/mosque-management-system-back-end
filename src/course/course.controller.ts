import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/types/auth-user';
import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { AssignManagerDto } from './dto/assign-manager.dto';
import { EnrollStudentsDto } from './dto/enroll-students.dto';
import { MoveEnrollmentDto } from './dto/move-enrollment.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'manager')
@Controller('courses')
export class CourseController {
  constructor(private courseService: CourseService) {}

  @Roles('admin')
  @Post()
  create(@Body() dto: CreateCourseDto) {
    return this.courseService.createCourse(dto);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.courseService.listCourses(user);
  }

  @Get(':courseId')
  get(
    @CurrentUser() user: AuthUser,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ) {
    return this.courseService.getCourse(user, courseId);
  }

  @Patch(':courseId')
  update(
    @CurrentUser() user: AuthUser,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.courseService.updateCourse(user, courseId, dto);
  }

  @Roles('admin')
  @Patch(':courseId/manager')
  assignManager(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() dto: AssignManagerDto,
  ) {
    return this.courseService.assignManager(courseId, dto.managerUsername);
  }

  @Post(':courseId/enrollments')
  enroll(
    @CurrentUser() user: AuthUser,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() dto: EnrollStudentsDto,
  ) {
    return this.courseService.enrollStudents(user, courseId, dto);
  }

  @Get(':courseId/enrollments')
  listEnrollments(
    @CurrentUser() user: AuthUser,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ) {
    return this.courseService.listEnrollments(user, courseId);
  }

  @Patch('enrollments/:enrollmentId')
  moveEnrollment(
    @CurrentUser() user: AuthUser,
    @Param('enrollmentId', ParseUUIDPipe) enrollmentId: string,
    @Body() dto: MoveEnrollmentDto,
  ) {
    return this.courseService.moveEnrollment(user, enrollmentId, dto);
  }

  @Delete('enrollments/:enrollmentId')
  removeEnrollment(
    @CurrentUser() user: AuthUser,
    @Param('enrollmentId', ParseUUIDPipe) enrollmentId: string,
  ) {
    return this.courseService.removeEnrollment(user, enrollmentId);
  }
}
