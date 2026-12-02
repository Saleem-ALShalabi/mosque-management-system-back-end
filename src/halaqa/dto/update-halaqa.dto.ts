import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const UpdateHalaqaSchema = z.object({
  name: z.string().min(2).optional(),
  teacherUsername: z.string().min(3).optional(),
  scheduleNote: z.string().max(500).nullable().optional(),
});

export class UpdateHalaqaDto extends createZodDto(UpdateHalaqaSchema) {}
