// src/middleware.ts
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // 🔒 Protect all /admin routes
  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    // 🔹 Full access for admin
    if (token.role === "admin") {
      return NextResponse.next();
    }

    // 🔹 Supervisors — permission-based routing
    if (token.role === "supervisor") {
      const routePermissions: Record<string, string[]> = {
        "/admin/products": ["add_product", "edit_product", "delete_product"],
        "/admin/orders": ["manage_orders"],
        "/admin/analytics": ["view_analytics"],
        "/admin/reviews": ["approve_reviews"],
        "/admin/settings": ["manage_settings"],
      };

      for (const [route, perms] of Object.entries(routePermissions)) {
        if (pathname.startsWith(route)) {
          const hasAccess = perms.some((perm) =>
            (token.permissions as string[])?.includes(perm)
          );
          if (!hasAccess) {
            return NextResponse.redirect(new URL("/auth/unauthorized", req.url));
          }
        }
      }

      return NextResponse.next();
    }

    // 🔹 Default: deny access
    return NextResponse.redirect(new URL("/auth/unauthorized", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
