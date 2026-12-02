import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { LessonService } from './lesson.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/types/auth-user';
import { createLessonDto } from './dto/create-lesson.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('lesson')
export class LessonController {
  constructor(private lessonService: LessonService) {}

  @Roles('admin', 'manager', 'teacher')
  @Post()
  createLesson(@CurrentUser() user: AuthUser, @Body() dto: createLessonDto) {
    return this.lessonService.createLesson(user, dto);
  }

  @Roles('admin', 'manager', 'teacher')
  @Patch(':lessonId/publish')
  publishLesson(
    @CurrentUser() user: AuthUser,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
  ) {
    return this.lessonService.publishLesson(user, lessonId);
  }

  @Get(':subjectId/get-published')
  getPublishedLessons(@Param('subjectId', ParseUUIDPipe) subjectId: string) {
    return this.lessonService.findPublishedLessonBySubject(subjectId);
  }
}
