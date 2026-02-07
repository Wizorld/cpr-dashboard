import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";

dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function listUsers() {
    try {
        const users = await prisma.user.findMany({
            include: { accounts: true },
        });
        console.log(`Total Users: ${users.length}`);
        users.forEach(u => {
            console.log(`- ${u.email} [${u.role}] (ID: ${u.id})`);
            u.accounts.forEach(a => console.log(`  * Account: ${a.provider}`));
        });
    } catch (error) {
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

listUsers();
