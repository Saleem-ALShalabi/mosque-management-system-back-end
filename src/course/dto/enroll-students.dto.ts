import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const EnrollStudentsSchema = z.object({
  halaqaId: z.string().uuid(),
  studentUsernames: z.array(z.string().min(1)).min(1).max(100),
});

export class EnrollStudentsDto extends createZodDto(EnrollStudentsSchema) {}
