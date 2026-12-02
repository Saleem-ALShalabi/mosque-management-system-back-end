import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/types/auth-user';
import { HalaqaService } from './halaqa.service';
import { CreateHalaqaDto } from './dto/create-halaqa.dto';
import { UpdateHalaqaDto } from './dto/update-halaqa.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'manager')
@Controller('halaqat')
export class HalaqaController {
  constructor(private halaqaService: HalaqaService) {}

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateHalaqaDto) {
    return this.halaqaService.createHalaqa(user, dto);
  }

  @Roles('admin', 'manager', 'teacher')
  @Get()
  list(
    @CurrentUser() user: AuthUser,
    @Query('courseId', new ParseUUIDPipe({ optional: true }))
    courseId?: string,
  ) {
    return this.halaqaService.listHalaqat(user, courseId);
  }

  @Roles('admin', 'manager', 'teacher')
  @Get(':halaqaId')
  get(
    @CurrentUser() user: AuthUser,
    @Param('halaqaId', ParseUUIDPipe) halaqaId: string,
  ) {
    return this.halaqaService.getHalaqa(user, halaqaId);
  }

  @Patch(':halaqaId')
  update(
    @CurrentUser() user: AuthUser,
    @Param('halaqaId', ParseUUIDPipe) halaqaId: string,
    @Body() dto: UpdateHalaqaDto,
  ) {
    return this.halaqaService.updateHalaqa(user, halaqaId, dto);
  }

  @Delete(':halaqaId')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('halaqaId', ParseUUIDPipe) halaqaId: string,
  ) {
    return this.halaqaService.deleteHalaqa(user, halaqaId);
  }
}
