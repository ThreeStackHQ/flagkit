import { z } from "zod";

export const env = z
  .object({
    DATABASE_URL: z.string().min(1),
    NEXTAUTH_SECRET: z.string().min(32),
    RESEND_API_KEY: z.string().min(1),
    STRIPE_SECRET_KEY: z.string().min(1),
    STRIPE_WEBHOOK_SECRET: z.string().min(1),
    CRON_SECRET: z.string().min(32),
    NEXT_PUBLIC_APP_URL: z.string().url(),
  })
  .parse(process.env);
