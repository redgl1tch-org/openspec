import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().url().optional(),
  DB_HOST: z.string().optional(),
  DB_PORT: z.coerce.number().int().min(1).max(65535).optional(),
  DB_USER: z.string().optional(),
  DB_PASSWORD: z.string().optional(),
  DB_NAME: z.string().optional(),
}).superRefine((value, context) => {
  const hasDatabaseUrl = Boolean(value.DATABASE_URL);
  const hasDatabaseParts = Boolean(value.DB_HOST && value.DB_PORT && value.DB_USER && value.DB_PASSWORD && value.DB_NAME);
  if (!hasDatabaseUrl && !hasDatabaseParts) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Provide DATABASE_URL or the complete DB_HOST, DB_PORT, DB_USER, DB_PASSWORD and DB_NAME set',
      path: ['DATABASE_URL'],
    });
  }
});

export type Env = z.infer<typeof envSchema>;
export const envValidationSchema = envSchema;
