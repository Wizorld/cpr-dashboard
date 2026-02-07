import NextAuth from "next-auth";
import authConfig from "./auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const role = req.auth?.user?.role;

    console.log(`[Middleware] Path: ${nextUrl.pathname}, LoggedIn: ${isLoggedIn}, Role: ${role}`);

    const isAuthRoute = nextUrl.pathname.startsWith("/api/auth");
    const isLoginPage = nextUrl.pathname === "/login";

    // Always allow auth API routes and login page
    if (isAuthRoute || isLoginPage) {
        return NextResponse.next();
    }

    // Redirect unauthenticated users to login
    if (!isLoggedIn) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    // Redirect admins from home to admin panel
    if (nextUrl.pathname === "/" && role === "ADMIN") {
        return NextResponse.redirect(new URL("/admin", nextUrl));
    }

    // Redirect system admins from home to system-admin panel
    if (nextUrl.pathname === "/" && role === "SYSTEM_ADMIN") {
        return NextResponse.redirect(new URL("/system-admin", nextUrl));
    }

    // Role-based protection
    if (nextUrl.pathname.startsWith("/admin") && role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", nextUrl));
    }

    if (nextUrl.pathname.startsWith("/system-admin") && role !== "SYSTEM_ADMIN") {
        return NextResponse.redirect(new URL("/", nextUrl));
    }

    if (nextUrl.pathname.startsWith("/instructor") && !["ADMIN", "INSTRUCTOR"].includes(role || "")) {
        return NextResponse.redirect(new URL("/", nextUrl));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
