import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";

dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function promoteUser(email: string, role: string) {
    try {
        await prisma.user.update({
            where: { email },
            data: { role },
        });
        console.log(`Successfully promoted ${email} to ${role}`);
    } catch (error) {
        console.error(`Error promoting user: ${error}`);
    } finally {
        await prisma.$disconnect();
    }
}

const email = process.argv[2];
const role = process.argv[3] || "ADMIN";

if (!email) {
    console.log("Usage: npx tsx scripts/promote-user.ts <email> [role]");
    process.exit(1);
}

promoteUser(email, role);
