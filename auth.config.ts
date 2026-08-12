import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAuthPage = nextUrl.pathname.startsWith("/login");
      const isApiRoute = nextUrl.pathname.startsWith("/api/");

      if (isApiRoute) return true; // API routes handle their own auth
      if (isOnAuthPage) {
        if (isLoggedIn) return Response.redirect(new URL("/games", nextUrl));
        return true;
      }
      if (!isLoggedIn) return false; // Redirect to login
      return true;
    },
  },
  providers: [], // configured in lib/auth.ts
} satisfies NextAuthConfig;
