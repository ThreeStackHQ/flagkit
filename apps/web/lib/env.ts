import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url().optional(),
  RESEND_API_KEY: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  STRIPE_PRICE_INDIE: z.string().min(1).optional().default("price_indie_placeholder"),
  STRIPE_PRICE_PRO: z.string().min(1).optional().default("price_pro_placeholder"),
  CRON_SECRET: z.string().min(32),
  NEXT_PUBLIC_APP_URL: z.string().url().optional().default("http://localhost:3000"),
  OPENAI_API_KEY: z.string().min(1).optional().default("sk-placeholder"),
});

// Only validate at runtime, not build time
export const env = process.env.SKIP_ENV_VALIDATION
  ? (process.env as any)
  : (() => {
      const result = envSchema.safeParse(process.env);
      if (!result.success) {
        console.error("Invalid env vars:", result.error.format());
        return process.env as any;
      }
      return result.data;
    })();
