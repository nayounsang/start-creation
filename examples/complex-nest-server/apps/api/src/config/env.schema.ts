import { z } from 'zod';

const optionalValue = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess((value: unknown) => (value === '' ? undefined : value), schema);

export const envSchema = z
  .object({
    PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
    HOST: z.string().min(1).default('127.0.0.1'),
    SUPABASE_URL: optionalValue(z.url().optional()),
    SUPABASE_JWT_SECRET: optionalValue(z.string().min(32).optional()),
    CORS_ORIGINS: z
      .string()
      .default('')
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
  })
  .superRefine((env, context) => {
    if (env.SUPABASE_JWT_SECRET && !env.SUPABASE_URL) {
      context.addIssue({
        code: 'custom',
        path: ['SUPABASE_URL'],
        message: 'SUPABASE_URL is required when SUPABASE_JWT_SECRET is set.',
      });
    }
  });
