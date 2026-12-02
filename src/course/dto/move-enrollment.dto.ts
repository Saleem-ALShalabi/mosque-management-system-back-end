import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const MoveEnrollmentSchema = z.object({
  halaqaId: z.string().uuid(),
});

export class MoveEnrollmentDto extends createZodDto(MoveEnrollmentSchema) {}
