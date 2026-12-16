import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";

const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

const socialProviders: Record<string, { clientId: string; clientSecret: string; disableImplicitSignUp: boolean }> = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    disableImplicitSignUp: true,
  };
}

export const auth = betterAuth({
  baseURL,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  session: {
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8,
  },
  socialProviders,
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "CLIENT", input: false },
      company: { type: "string", required: false },
      locale: { type: "string", required: false, defaultValue: "en" },
      timeZone: { type: "string", required: false },
    },
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        const record = await prisma.user.findUnique({
          where: { id: user.id },
          select: { role: true, _count: { select: { projects: true } } },
        });
        if (record?.role === "ADMIN") {
          throw new APIError("FORBIDDEN", { message: "Studio accounts can’t be deleted here." });
        }
        if (record && record._count.projects > 0) {
          throw new APIError("BAD_REQUEST", {
            message: "Your account has projects and invoices the studio has to keep. Contact the studio to close it.",
          });
        }
      },
    },
  },
  trustedOrigins: process.env.NODE_ENV === "production" ? [baseURL] : [baseURL, "http://localhost:*"],
});

export const hasGoogle = Boolean(socialProviders.google);
