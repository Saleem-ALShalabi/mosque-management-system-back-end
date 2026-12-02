import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
const createLessonSchema = z.object({
  subjectId: z.string().uuid(),
  title: z.string().min(2),
  order: z.number().int().positive(),
  scheduledAt: z.coerce.date().optional(),
  fileId: z.string().uuid().optional(), // uploaded PDF (files module, phase 2)
});
export class createLessonDto extends createZodDto(createLessonSchema) {}
