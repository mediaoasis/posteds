/* eslint-disable no-console */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkBrandDNA() {
  try {
    console.log('🔍 Checking Brand DNA database records...\n');
    
    const totalCount = await prisma.brandDNA.count();
    console.log(`Total Brand DNA records: ${totalCount}\n`);
    
    const activeDNAs = await prisma.brandDNA.findMany({
      where: { isActive: true },
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            username: true,
            email: true
          }
        }
      }
    });
    
    if (activeDNAs.length === 0) {
      console.log('❌ No active Brand DNA records found in database!');
      console.log('   This means Brand DNA is not being saved properly.\n');
      
      // Check if there are any inactive ones
      const inactiveDNAs = await prisma.brandDNA.findMany({
        where: { isActive: false },
        take: 5,
        orderBy: { createdAt: 'desc' }
      });
      
      if (inactiveDNAs.length > 0) {
        console.log(`⚠️  Found ${inactiveDNAs.length} inactive Brand DNA records`);
        console.log('   They might have been marked as inactive incorrectly.\n');
      }
    } else {
      console.log(`✅ Found ${activeDNAs.length} active Brand DNA record(s):\n`);
      activeDNAs.forEach((dna, index) => {
        console.log(`${index + 1}. User: ${dna.user.username} (${dna.user.email || 'No email'})`);
        console.log(`   Voice: ${dna.voice}`);
        console.log(`   Audience: ${dna.audienceType}`);
        console.log(`   Created: ${dna.createdAt}`);
        console.log(`   Active: ${dna.isActive}`);
        console.log('');
      });
    }
    
    // Check recent credit transactions for brand_dna actions
    console.log('💳 Checking recent Brand DNA credit transactions...\n');
    const brandDNATransactions = await prisma.creditTransaction.findMany({
      where: {
        action: 'brand_dna'
      },
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            username: true
          }
        }
      }
    });
    
    if (brandDNATransactions.length === 0) {
      console.log('❌ No Brand DNA credit transactions found!');
      console.log('   Users might not be getting charged for Brand DNA generation.\n');
    } else {
      console.log(`✅ Found ${brandDNATransactions.length} Brand DNA credit transaction(s):\n`);
      brandDNATransactions.forEach((tx, index) => {
        console.log(`${index + 1}. User: ${tx.user.username}`);
        console.log(`   Amount: ${tx.amount} credits`);
        console.log(`   Balance: ${tx.balanceBefore} → ${tx.balanceAfter}`);
        console.log(`   Date: ${tx.createdAt}`);
        console.log('');
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkBrandDNA();
