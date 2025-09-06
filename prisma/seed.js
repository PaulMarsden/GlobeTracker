const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Check if the default user already exists
  let defaultUser = await prisma.user.findFirst({
    where: {
      name: 'Me'
    }
  });

  if (!defaultUser) {
    console.log('Creating default user "Me"...');
    defaultUser = await prisma.user.create({
      data: {
        name: 'Me',
        email: null,
      },
    });
    console.log('Created default user:', { id: defaultUser.id, name: defaultUser.name });
  } else {
    console.log('Default user already exists:', { id: defaultUser.id, name: defaultUser.name });
  }

  // Since userId is now NOT NULL, all existing records should already be assigned
  // Let's just verify the data is properly associated
  const userTrips = await prisma.trip.count({
    where: {
      userId: defaultUser.id
    }
  });

  const userEvidence = await prisma.evidence.count({
    where: {
      userId: defaultUser.id
    }
  });

  console.log(`Verified: ${userTrips} trips and ${userEvidence} evidence items belong to default user`);

  // Seed default residency rules for the default user
  console.log('Seeding default residency rules...');
  
  const defaultRules = [
    {
      countryCode: 'GB',
      ruleType: 'MAX',
      windowType: 'TAX_YEAR',
      windowAnchor: '04-06',
      thresholdDays: 90,
      notes: 'UK tax year residency rule - max 90 days'
    },
    {
      countryCode: 'AE',
      ruleType: 'MIN',
      windowType: 'ROLLING_12M',
      windowAnchor: null,
      thresholdDays: 90,
      notes: 'UAE residency rule - min 90 days in rolling 12 months'
    },
    {
      countryCode: 'IT',
      ruleType: 'MAX',
      windowType: 'ROLLING_12M',
      windowAnchor: null,
      thresholdDays: 180,
      notes: 'Italy tax residency rule - max 180 days in rolling 12 months'
    },
    {
      countryCode: 'ES',
      ruleType: 'MAX',
      windowType: 'ROLLING_12M',
      windowAnchor: null,
      thresholdDays: 180,
      notes: 'Spain tax residency rule - max 180 days in rolling 12 months'
    }
  ];

  for (const rule of defaultRules) {
    // Upsert by userId + countryCode to ensure idempotency
    const existingRule = await prisma.residencyRule.findFirst({
      where: {
        userId: defaultUser.id,
        countryCode: rule.countryCode
      }
    });

    if (!existingRule) {
      await prisma.residencyRule.create({
        data: {
          userId: defaultUser.id,
          ...rule
        }
      });
      console.log(`Created residency rule for ${rule.countryCode}`);
    } else {
      console.log(`Residency rule for ${rule.countryCode} already exists`);
    }
  }

  // Display summary
  const totalTrips = await prisma.trip.count();
  const totalEvidence = await prisma.evidence.count();
  const totalUsers = await prisma.user.count();
  const totalResidencyRules = await prisma.residencyRule.count();

  console.log('\n=== Database Seed Summary ===');
  console.log(`Total users: ${totalUsers}`);
  console.log(`Total trips: ${totalTrips}`);
  console.log(`Total evidence items: ${totalEvidence}`);
  console.log(`Total residency rules: ${totalResidencyRules}`);
  console.log(`Default user ID: ${defaultUser.id}`);
  console.log('=============================\n');

  console.log('Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
