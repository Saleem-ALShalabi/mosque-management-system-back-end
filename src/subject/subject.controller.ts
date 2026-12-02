import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SubjectService } from './subject.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/types/auth-user';
import { createSubjectDto } from './dto/create-subject.dto';
import { updateSubjectDto } from './dto/update-subject.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'manager', 'teacher')
@Controller('subject')
export class SubjectController {
  constructor(private subjectService: SubjectService) {}

  @Post()
  createSubject(@CurrentUser() user: AuthUser, @Body() dto: createSubjectDto) {
    return this.subjectService.createSubject(user, dto);
  }

  @Get()
  listSubjects(
    @CurrentUser() user: AuthUser,
    @Query('halaqaId', ParseUUIDPipe) halaqaId: string,
  ) {
    return this.subjectService.listSubjects(user, halaqaId);
  }

  @Patch(':subjectId')
  updateSubjectById(
    @CurrentUser() user: AuthUser,
    @Param('subjectId', ParseUUIDPipe) subjectId: string,
    @Body() dto: updateSubjectDto,
  ) {
    return this.subjectService.changeSubjectById(user, subjectId, dto);
  }

  @Patch(':subjectId/end')
  endSubject(
    @CurrentUser() user: AuthUser,
    @Param('subjectId', ParseUUIDPipe) subjectId: string,
  ) {
    return this.subjectService.endSubject(user, subjectId);
  }
}
