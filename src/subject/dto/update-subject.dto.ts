import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
const updateSubjectSchema = z.object({
  title: z.string().min(2).optional(),
  weekday: z.number().int().min(0).max(6).nullable().optional(),
  startDate: z.coerce.date().optional(),
});
export class updateSubjectDto extends createZodDto(updateSubjectSchema) {}
