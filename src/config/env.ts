import "dotenv/config";
import * as z from "zod";

const envObject = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  HOST: z.string().default("localhost"),
  PORT: z.coerce.number().positive().default(3000),

  POSTGRES_USER: z.string(),
  POSTGRES_PASSWORD: z.string(),
  POSTGRES_DB: z.string(),
  POSTGRES_PORT: z.coerce.number().positive(),

  REDIS_HOST: z.string(),
  REDIS_PORT: z.coerce.number().positive(),

  DATABASE_URL: z.string(),

  CLIENT_URL: z
    .string()
    .transform((value) => JSON.parse(value))
    .pipe(z.array(z.url())),
});

const envSchema = envObject.superRefine((data, ctx) => {
  if (data.NODE_ENV !== "production") return;

  // Production-only validations
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("❌ Invalid environment variables:");
  console.error(z.flattenError(parsedEnv.error).fieldErrors);
  process.exit(1);
}

export const env = parsedEnv.data;

export type Env = typeof env;
