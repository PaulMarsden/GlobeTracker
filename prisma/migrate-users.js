const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function migrateUsers() {
  try {
    console.log('Starting user migration...');

    // Check if any users exist
    const existingUsers = await prisma.user.findMany();
    
    if (existingUsers.length === 0) {
      console.log('No users found, creating default "Me" user...');
      
      // Create default user
      const defaultUser = await prisma.user.create({
        data: {
          name: 'Me',
          email: null,
        },
      });
      
      console.log('Created default user:', defaultUser);
      
      // Get all existing trips and evidence
      const existingTrips = await prisma.trip.findMany();
      const existingEvidence = await prisma.evidence.findMany();
      
      console.log(`Found ${existingTrips.length} existing trips`);
      console.log(`Found ${existingEvidence.length} existing evidence items`);
      
      // Update all existing trips to belong to the default user
      if (existingTrips.length > 0) {
        await prisma.trip.updateMany({
          where: {},
          data: {
            userId: defaultUser.id,
          },
        });
        console.log('Updated all trips with userId');
      }
      
      // Update all existing evidence to belong to the default user
      if (existingEvidence.length > 0) {
        await prisma.evidence.updateMany({
          where: {},
          data: {
            userId: defaultUser.id,
          },
        });
        console.log('Updated all evidence with userId');
      }
      
      console.log('Migration completed successfully!');
      console.log('Default user ID for seeding:', defaultUser.id);
      
    } else {
      console.log('Users already exist, skipping migration');
      console.log('Existing users:', existingUsers);
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  migrateUsers()
    .then(() => {
      console.log('Migration script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration script failed:', error);
      process.exit(1);
    });
}

module.exports = { migrateUsers };
