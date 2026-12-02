import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const AssignManagerSchema = z.object({
  managerUsername: z.string().min(3),
});

export class AssignManagerDto extends createZodDto(AssignManagerSchema) {}
