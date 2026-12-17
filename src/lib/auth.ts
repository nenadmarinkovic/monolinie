import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { magicLink, twoFactor } from "better-auth/plugins";
import { BRIEF_COOKIE, attachBriefToNewUser, isPendingBriefFor } from "@/lib/briefs";
import { sendMail } from "@/lib/mail";
import { signInLinkEmail } from "@/lib/auth-emails";
import { LANG_COOKIE, toLang } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

const socialProviders: {
  google?: { clientId: string; clientSecret: string; disableImplicitSignUp: boolean };
  microsoft?: { clientId: string; clientSecret: string; tenantId: string; disableImplicitSignUp: boolean };
} = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    disableImplicitSignUp: true,
  };
}
if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
  socialProviders.microsoft = {
    clientId: process.env.MICROSOFT_CLIENT_ID,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
    tenantId: process.env.MICROSOFT_TENANT_ID || "common",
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
  plugins: [
    magicLink({
      disableSignUp: true,
      expiresIn: 15 * 60,
      storeToken: "hashed",
      sendMagicLink: async ({ email, url }) => {
        const user = await prisma.user.findUnique({ where: { email }, select: { name: true, locale: true } });
        if (!user) return;
        await sendMail({ to: { email, name: user.name }, ...signInLinkEmail(user.name, url, toLang(user.locale)) });
      },
    }),
    twoFactor({ issuer: "Monolinie", allowPasswordless: true }),
  ],
  hooks: {
    after: createAuthMiddleware(async (context) => {
      const created = context.context.newSession;
      if (!created || !/^\/(sign-in|callback|magic-link|two-factor)/.test(context.path)) return;
      const user = await prisma.user.findUnique({ where: { id: created.user.id }, select: { locale: true } });
      context.setCookie(LANG_COOKIE, toLang(user?.locale), { path: "/", maxAge: 365 * 24 * 60 * 60, sameSite: "lax" });
    }),
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user, context) => {
          const token = context?.getCookie(BRIEF_COOKIE);
          if (token) await attachBriefToNewUser(token, user.id, user.email);
        },
      },
    },
  },
  user: {
    validateUserInfo: async ({ user, source }, context) => {
      if (source.action !== "create-user" || source.method !== "oauth") return;
      const token = context.getCookie(BRIEF_COOKIE);
      if (token && user.email && user.emailVerified && (await isPendingBriefFor(token, user.email))) return;
      return {
        error: "brief_required",
        errorDescription: "Start a project first, then create your profile from the link in your email.",
      };
    },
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
export const hasMicrosoft = Boolean(socialProviders.microsoft);
