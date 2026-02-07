const { PrismaClient } = require('@prisma/client');
try {
    const prisma = new PrismaClient({
        datasourceUrl: process.env.DATABASE_URL || 'file:./dev.db'
    });
    console.log('Successfully created PrismaClient with datasourceUrl');
} catch (e) {
    console.error('Failed with datasourceUrl:', e.message);
    try {
        const prisma = new PrismaClient({
            datasources: {
                db: {
                    url: process.env.DATABASE_URL || 'file:./dev.db'
                }
            }
        });
        console.log('Successfully created PrismaClient with datasources');
    } catch (e2) {
        console.error('Failed with datasources:', e2.message);
    }
}
