// ./src/env.ts

import { config } from "dotenv";
import { expand } from "dotenv-expand";
import { z } from "zod";

expand(config({ override: true }));

const envSchema = z.object({
  APP_NAME: z.string().trim().min(1).default("nexwire"),
  APP_ENV: z.enum(["development", "production", "test"]).default("development"),
  APP_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  APP_URL: z.string().trim().min(1, "APP_URL is required in .env"),
  UI: z
    .string()
    .default("true")
    .transform((value) => value.trim().toLowerCase() !== "false" && value.trim() !== "0"),
  FRONTEND_URL: z
    .string()
    .optional()
    .transform((value) => value?.trim() || undefined),
  DATABASE_URL: z.string().default("sqlite:./src/storage/database/nexwire.sqlite"),
  REDIS: z
    .string()
    .default("false")
    .transform((value) => value.trim().toLowerCase() !== "false" && value.trim() !== "0"),
  REDIS_URL: z.string().default("redis://127.0.0.1:6379"),
  REDIS_PREFIX: z.string().trim().min(1).default("nexwire"),
  JWT_ACCESS_SECRET: z.string().trim().min(1, "JWT_ACCESS_SECRET is required"),
  JWT_REFRESH_SECRET: z.string().trim().min(1, "JWT_REFRESH_SECRET is required"),
  COOKIE_SECRET: z.string().trim().min(1, "COOKIE_SECRET is required"),
  STORAGE_ACCESS_KEY_ID: z
    .string()
    .optional()
    .transform((value) => value?.trim() || undefined),
  STORAGE_SECRET_ACCESS_KEY: z
    .string()
    .optional()
    .transform((value) => value?.trim() || undefined),
  MAIL_USERNAME: z.string().default(""),
  MAIL_PASSWORD: z.string().default(""),
  OPEN_API: z
    .string()
    .default("true")
    .transform((value) => value.trim().toLowerCase() !== "false" && value.trim() !== "0"),
  SOCKET: z
    .string()
    .default("false")
    .transform((value) => value.trim().toLowerCase() !== "false" && value.trim() !== "0"),
  SECURITY_HEADERS: z
    .string()
    .default("true")
    .transform((value) => value.trim().toLowerCase() !== "false" && value.trim() !== "0"),
  READY_CHECK_DB: z
    .string()
    .default("true")
    .transform((value) => value.trim().toLowerCase() !== "false" && value.trim() !== "0"),
  READY_CHECK_REDIS: z
    .string()
    .default("true")
    .transform((value) => value.trim().toLowerCase() !== "false" && value.trim() !== "0"),
  READY_CHECK_MAIL: z
    .string()
    .default("false")
    .transform((value) => value.trim().toLowerCase() !== "false" && value.trim() !== "0")
});

const parsedEnv = envSchema.parse(process.env);

export const env = {
  ...parsedEnv,
  FRONTEND_URL: parsedEnv.FRONTEND_URL
};

export type Env = typeof env;
