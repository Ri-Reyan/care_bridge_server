import { env } from "./env";

export const config = {
  node_env: env?.NODE_ENV,
  host: env?.HOST,
  port: env?.PORT,

  postgres_user: env?.POSTGRES_USER,
  postgres_password: env?.POSTGRES_PASSWORD,
  postgres_db: env?.POSTGRES_DB,
  postgres_port: env?.POSTGRES_PORT,
  database_url: env?.DATABASE_URL,

  redis_host: env?.REDIS_HOST,
  redis_port: env?.REDIS_PORT,

  client_url: env.CLIENT_URL,
} as const;

export type AppConfig = typeof config;
