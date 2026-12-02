import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CourseSettingsSchema } from './create-course.dto';

const UpdateCourseSchema = CourseSettingsSchema.extend({
  name: z.string().min(2).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().nullable().optional(),
  isActive: z.boolean().optional(),
});

/** Managers may update their own course; changing the manager is admin-only. */
export class UpdateCourseDto extends createZodDto(UpdateCourseSchema) {}
