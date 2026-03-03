import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "./db";
import { workspaces, workspaceApiKeys } from "@flagkit/db";
import { randomBytes, createHash } from "crypto";
import { eq } from "drizzle-orm";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db as any),
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: "FlagKit <noreply@threestack.io>",
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    session({ session, token }) {
      if (token?.sub) session.user.id = token.sub;
      return session;
    },
    async signIn({ user }) {
      if (!user.email) return true;
      // Auto-create workspace on first login
      const existing = await (db as any).query.workspaces.findFirst({
        where: eq(workspaces.ownerId, user.id!),
      });
      if (!existing) {
        const slug = user.email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "-");
        const wsId = crypto.randomUUID();
        await (db as any).insert(workspaces).values({
          id: wsId,
          name: `${slug}'s workspace`,
          slug: `${slug}-${Math.random().toString(36).slice(2, 6)}`,
          ownerId: user.id!,
        });
        // Create API key (shown once, stored SHA-256)
        const plainKey = `fk_live_${randomBytes(32).toString("hex")}`;
        const keyHash = createHash("sha256").update(plainKey).digest("hex");
        await (db as any).insert(workspaceApiKeys).values({ workspaceId: wsId, keyHash });
      }
      return true;
    },
  },
});
