import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateHalaqaSchema = z.object({
  courseId: z.string().uuid(),
  name: z.string().min(2),
  teacherUsername: z.string().min(3),
  scheduleNote: z.string().max(500).optional(),
});

export class CreateHalaqaDto extends createZodDto(CreateHalaqaSchema) {}
