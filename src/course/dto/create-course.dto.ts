import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CourseSettingsSchema = z.object({
  attendancePoints: z.number().int().min(0).optional(),
  latePoints: z.number().int().min(0).optional(),
  pointsPerQuranPage: z.number().int().min(0).optional(),
  sabrPassMark: z.number().int().min(0).max(100).optional(),
  sabrPoints: z.number().int().min(0).optional(),
});

const CreateCourseSchema = CourseSettingsSchema.extend({
  name: z.string().min(2),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  managerUsername: z.string().min(3).optional(),
});

export class CreateCourseDto extends createZodDto(CreateCourseSchema) {}
