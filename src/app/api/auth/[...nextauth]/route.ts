import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import type { JWT } from "next-auth/jwt";
import type { Session, User, Account } from "next-auth";
import { registerUserWithBackend } from "./utils";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],

  pages: {
    signIn: "/login",
  },

  callbacks: {
    async jwt({
      token,
      user,
      account,
    }: {
      token: JWT & { userId?: string | number; accessToken?: string };
      user?: User;
      account?: Account | null;
    }) {
      if (account && user) {
        token.accessToken = account.access_token;

        if (account.provider === "google") {
          try {
            // ✅ Normalize user BEFORE sending to backend
            const normalizedUser = {
              name: user.name || "",
              email: user.email || "",
              image: user.image || "",
            };

            const result = await registerUserWithBackend(
              normalizedUser,
              account
            );

            console.log("Backend register result:", result);

            if (result) {
              const r = result as Record<string, unknown>;

              const userId =
                (r as any).id ||
                (r as any).user_id ||
                (r as any).userId;

              if (userId) {
                token.userId = userId;
              } else {
                console.error("❌ Backend response missing user ID:", result);
              }
            }
          } catch (error) {
            console.error("❌ Error storing backend user ID:", error);
          }
        }
      }

      return token;
    },

    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT & { userId?: string | number; accessToken?: string };
    }) {
      if (session.user) {
        if (token.userId) {
          (session.user as any).id = String(token.userId);
        } else {
          console.log("⚠️ No userId in token!");
        }

        if (token.accessToken) {
          (session as any).accessToken = token.accessToken;
        }
      }

      return session;
    },

    async signIn() {
      return true;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };