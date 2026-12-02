import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
const createSubjectSchema = z.object({
  halaqaId: z.string().uuid(),
  title: z.string().min(2, 'Subject name must be at least 2 letters'),
  weekday: z.number().int().min(0).max(6).optional(), // 0 = Sunday
  startDate: z.coerce.date().optional(),
});
export class createSubjectDto extends createZodDto(createSubjectSchema) {}
