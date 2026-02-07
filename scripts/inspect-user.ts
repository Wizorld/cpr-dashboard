import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";

dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function inspectUser(email: string) {
    try {
        const user = await prisma.user.findUnique({
            where: { email },
            include: { accounts: true },
        });

        if (!user) {
            console.log(`User with email ${email} NOT FOUND in database.`);
            return;
        }

        console.log("--- User Info ---");
        console.log(`ID: ${user.id}`);
        console.log(`Email: ${user.email}`);
        console.log(`Role: ${user.role}`);
        console.log("--- Linked Accounts ---");
        user.accounts.forEach(acc => {
            console.log(`Provider: ${acc.provider}, ID: ${acc.providerAccountId}`);
        });
    } catch (error) {
        console.error(`Error: ${error}`);
    } finally {
        await prisma.$disconnect();
    }
}

const email = process.argv[2];
if (!email) {
    console.log("Usage: npx tsx scripts/inspect-user.ts <email>");
    process.exit(1);
}

inspectUser(email);
