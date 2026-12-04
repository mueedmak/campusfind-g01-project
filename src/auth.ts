import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { credentialsSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/security";
export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  pages: { signIn: "/login", error: "/login" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(input) {
        const parsed = credentialsSchema.safeParse(input);
        if (!parsed.success) return null;
        await rateLimit(`login:${parsed.data.email}`, 20);
        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        });
        // Use a valid fixed hash for a comparable password-check path when an account is missing.
        const valid = await compare(
          parsed.data.password,
          user?.passwordHash ||
            "$2b$12$C6UzMDM.H6dfI/f/IKcEe.oh7IHLv6cK6A0TjEqB0C2sQgK/9H5wK",
        );
        if (!user || !user.active || !valid || !user.passwordHash) return null;
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
    ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
      ? [
          GitHub({
            clientId: process.env.AUTH_GITHUB_ID,
            clientSecret: process.env.AUTH_GITHUB_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "github") return true;
      if (!user.email) return false;
      const linked = await prisma.account.findUnique({
        where: {
          provider_providerAccountId: {
            provider: "github",
            providerAccountId: account.providerAccountId,
          },
        },
        include: { user: true },
      });
      if (linked) {
        if (!linked.user.active) return false;
        user.id = linked.user.id;
        user.role = linked.user.role;
        return true;
      }
      // Never silently link an OAuth identity to an existing password account by email.
      if (
        await prisma.user.findUnique({
          where: { email: user.email.toLowerCase() },
        })
      )
        return "/login?error=OAuthAccountNotLinked";
      const created = await prisma.user.create({
        data: {
          name: user.name?.slice(0, 80) || "Campus member",
          email: user.email.toLowerCase(),
          role: "USER",
          accounts: {
            create: {
              provider: "github",
              providerAccountId: account.providerAccountId,
            },
          },
        },
      });
      user.id = created.id;
      user.role = created.role;
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = user.role ?? "USER";
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.uid ?? "";
      session.user.role = token.role ?? "USER";
      return session;
    },
  },
});
