import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateStudentSchema = z.object({
  name: z.string().min(2),
  username: z.string().min(3),
  password: z.string().min(6),
  birthYear: z.number().int().min(1950).max(new Date().getFullYear()),
  parentUsername: z.string().min(3).optional(),
});

export class CreateStudentDto extends createZodDto(CreateStudentSchema) {}
