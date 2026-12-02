import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateAccountSchema = z.object({
  name: z.string().min(2),
  username: z.string().min(3),
  password: z.string().min(6),
  email: z.string().email().optional(),
  phone: z.string().min(6).optional(),
});

/** Used for manager, teacher and parent accounts. */
export class CreateAccountDto extends createZodDto(CreateAccountSchema) {}
