import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/prisma";
import authConfig from "./auth.config";
import Nodemailer from "next-auth/providers/nodemailer";
import { DefaultSession } from "next-auth";


export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    adapter: PrismaAdapter(prisma),
    session: { strategy: "jwt" },
    callbacks: {
        ...authConfig.callbacks,
        async session({ session, token }) {
            console.log(`[Auth Session] Token Role: ${token.role}, User ID: ${token.sub}`);
            if (token.role && session.user) {
                session.user.role = token.role as string;
            }
            if (token.sub && session.user) {
                session.user.id = token.sub;
            }
            return session;
        },
        async jwt({ token, user }) {
            console.log(`[Auth JWT] Incoming Token Role: ${token.role}, User Presence: ${!!user}`);
            
            // Always fetch fresh role from DB (handles both initial sign-in and subsequent requests)
            if (token.sub || user?.id) {
                const userId = token.sub || (user as any)?.id;
                const dbUser = await prisma.user.findUnique({
                    where: { id: userId },
                });
                if (dbUser) {
                    token.role = dbUser.role;
                    console.log(`[Auth JWT] DB Role: ${token.role}`);
                }
            }

            return token;
        },
    },
    events: {
        async createUser({ user }: { user: any }) {
            // All users who sign up become ADMIN
            await prisma.user.update({
                where: { id: user.id },
                data: { role: "ADMIN" },
            });
            console.log(`User ${user.email} set to ADMIN.`);
        },
    },
    providers: [
        ...(authConfig.providers || []),
        Nodemailer({
            server: {
                host: process.env.EMAIL_SERVER_HOST,
                port: parseInt(process.env.EMAIL_SERVER_PORT || "587"),
                auth: {
                    user: process.env.EMAIL_SERVER_USER,
                    pass: process.env.EMAIL_SERVER_PASSWORD,
                },
            },
            from: process.env.EMAIL_FROM,
        }),
    ],
});

// Extend session user type
declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            role: string;
        } & DefaultSession["user"];
    }
}
