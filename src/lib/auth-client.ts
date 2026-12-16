import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, magicLinkClient, twoFactorClient } from "better-auth/client/plugins";
import type { auth } from "@/lib/auth";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), magicLinkClient(), twoFactorClient()],
});
