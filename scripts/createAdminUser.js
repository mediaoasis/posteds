import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

// Hash password using SHA-256 (matching server.js authentication)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function createAdminUser() {
  try {
    console.log('\n👤 Creating Admin User...\n');

    // Check if admin user already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'admin' }
    });

    if (existingAdmin) {
      console.log('✅ Admin user already exists:');
      console.log(`   Username: ${existingAdmin.username}`);
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Role: ${existingAdmin.role}`);
      console.log(`   Plan: ${existingAdmin.plan}`);
      console.log(`   Credits: ${existingAdmin.credits}\n`);
      return existingAdmin;
    }

    // Check if username 'admin' is taken by non-admin user
    const existingUser = await prisma.user.findUnique({
      where: { username: 'admin' }
    });

    if (existingUser && existingUser.role !== 'admin') {
      console.log('⚠️  Username "admin" exists but not an admin. Upgrading to admin role...\n');
      
      const admin = await prisma.user.update({
        where: { username: 'admin' },
        data: {
          role: 'admin',
          plan: 'enterprise',
          credits: 999999,
          maxCredits: 999999
        }
      });

      console.log('✅ User upgraded to admin successfully!\n');
      console.log('📋 Admin Credentials:');
      console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   Username: ${admin.username}`);
      console.log(`   Email: ${admin.email}`);
      console.log('   Password: (keep existing password)');
      console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   Role: ${admin.role}`);
      console.log(`   Plan: ${admin.plan}`);
      console.log(`   Credits: ${admin.credits}\n`);
      
      return admin;
    }

    // Create default admin user
    const adminData = {
      username: 'admin',
      email: 'admin@posteds.net',
      passwordHash: hashPassword('Admin@123'), // Default password - should be changed after first login
      role: 'admin',
      plan: 'enterprise',
      credits: 999999, // Unlimited credits for admin
      maxCredits: 999999
    };

    const admin = await prisma.user.create({
      data: adminData
    });

    console.log('✅ Admin user created successfully!\n');
    console.log('📋 Admin Credentials:');
    console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   Username: ${admin.username}`);
    console.log(`   Email: ${admin.email}`);
    console.log(`   Password: Admin@123`);
    console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   Role: ${admin.role}`);
    console.log(`   Plan: ${admin.plan}`);
    console.log(`   Credits: ${admin.credits}\n`);
    console.log('⚠️  IMPORTANT: Change the default password after first login!\n');

    return admin;

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run if executed directly
createAdminUser().catch(console.error);
