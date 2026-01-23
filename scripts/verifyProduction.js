import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function verifySetup() {
  console.log('\n🔍 Verifying Production Setup\n');
  console.log('=' .repeat(50));
  
  try {
    // Check database connection
    await prisma.$connect();
    console.log('✅ Database connection successful');
    console.log('   Database: posted');
    
    // Count Config entries
    const configCount = await prisma.config.count();
    console.log(`\n📊 Config Table:`);
    console.log(`   Total entries: ${configCount}`);
    
    // Show some key configs
    const geminiKey = await prisma.config.findUnique({ where: { key: 'gemini_api_key' } });
    const emailHost = await prisma.config.findUnique({ where: { key: 'email_host' } });
    const dbUrl = await prisma.config.findUnique({ where: { key: 'database_url' } });
    
    console.log(`   - gemini_api_key: ${geminiKey?.value ? '✅ Set' : '❌ Not set'}`);
    console.log(`   - email_host: ${emailHost?.value || 'Not set'}`);
    console.log(`   - database_url: ${dbUrl?.value ? '✅ Set' : '❌ Not set'}`);
    
    // Count PageContent entries
    const pageContentCount = await prisma.pageContent.count();
    console.log(`\n📄 PageContent Table:`);
    console.log(`   Total entries: ${pageContentCount}`);
    
    // Check pages
    const headerCount = await prisma.pageContent.count({ where: { pageId: 'header' } });
    const footerCount = await prisma.pageContent.count({ where: { pageId: 'footer' } });
    const termsCount = await prisma.pageContent.count({ where: { pageId: 'terms' } });
    const privacyCount = await prisma.pageContent.count({ where: { pageId: 'privacy' } });
    const faqCount = await prisma.pageContent.count({ where: { pageId: 'faq' } });
    const contactCount = await prisma.pageContent.count({ where: { pageId: 'contact' } });
    
    console.log(`   - Header: ${headerCount} items`);
    console.log(`   - Footer: ${footerCount} items`);
    console.log(`   - Terms: ${termsCount} items`);
    console.log(`   - Privacy: ${privacyCount} items`);
    console.log(`   - FAQ: ${faqCount} items`);
    console.log(`   - Contact: ${contactCount} items`);
    
    // Count users
    const userCount = await prisma.user.count();
    const adminCount = await prisma.user.count({ where: { role: 'admin' } });
    
    console.log(`\n👤 Users Table:`);
    console.log(`   Total users: ${userCount}`);
    console.log(`   Admin users: ${adminCount}`);
    
    if (adminCount === 0) {
      console.log(`   ⚠️  No admin users - create via signup page`);
    }
    
    console.log('\n' + '='.repeat(50));
    console.log('✨ Setup verification complete!\n');
    
    // Summary
    const allGood = configCount > 0 && pageContentCount > 0;
    if (allGood) {
      console.log('🎉 Production database "posted" is ready!');
      console.log('\n📋 Next steps:');
      console.log('   1. Start application: npm run dev:all');
      console.log('   2. Login at http://localhost:5173/login');
      console.log('   3. Admin credentials: admin / Admin@123');
      console.log('   4. ⚠️  Change admin password after first login!');
      console.log('\n📊 Management commands:');
      console.log('   • View database: npm run db:studio');
      console.log('   • Backend only: npm run server');
      console.log('   • Frontend only: npm run dev\n');
    } else {
      console.log('⚠️  Some data is missing. Re-run seed scripts if needed.\n');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

verifySetup();
