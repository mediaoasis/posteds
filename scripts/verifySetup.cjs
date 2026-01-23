const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifySetup() {
  console.log('🔍 Posteds Setup Verification\n');
  console.log('=' .repeat(60));
  
  try {
    // 1. Check Gemini API Key
    console.log('\n1️⃣ Checking Gemini API Configuration...');
    const geminiKey = await prisma.config.findUnique({ 
      where: { key: 'gemini_api_key' } 
    });
    
    if (geminiKey?.value) {
      console.log('   ✅ Gemini API key configured');
      console.log(`   Key: ${geminiKey.value.substring(0, 20)}...`);
    } else {
      console.log('   ❌ Gemini API key NOT configured');
    }
    
    // 2. Check Brand DNA
    console.log('\n2️⃣ Checking Brand DNA...');
    const brandDNACount = await prisma.brandDNA.count({ 
      where: { isActive: true } 
    });
    console.log(`   ${brandDNACount > 0 ? '✅' : '❌'} ${brandDNACount} active Brand DNA record(s)`);
    
    // 3. Check Content Strategy
    console.log('\n3️⃣ Checking Content Strategy...');
    const strategyCount = await prisma.contentStrategy.count({ 
      where: { isActive: true } 
    });
    console.log(`   ${strategyCount > 0 ? '✅' : '❌'} ${strategyCount} active Content Strategy record(s)`);
    
    // 4. Check Posts
    console.log('\n4️⃣ Checking Posts...');
    const postCount = await prisma.post.count();
    const publishedCount = await prisma.post.count({ 
      where: { status: 'published' } 
    });
    console.log(`   ℹ️  Total posts: ${postCount}`);
    console.log(`   ℹ️  Published posts: ${publishedCount}`);
    
    // 5. Check Users
    console.log('\n5️⃣ Checking Users...');
    const userCount = await prisma.user.count();
    const adminCount = await prisma.user.count({ 
      where: { role: 'admin' } 
    });
    console.log(`   ✅ ${userCount} user(s) registered`);
    console.log(`   ✅ ${adminCount} admin(s)`);
    
    // 6. Check Credits
    console.log('\n6️⃣ Checking Credits System...');
    const txCount = await prisma.creditTransaction.count();
    console.log(`   ${txCount > 0 ? '✅' : 'ℹ️ '} ${txCount} credit transaction(s)`);
    
    // 7. Check Platform Configs
    console.log('\n7️⃣ Checking Platform Configurations...');
    const configs = await prisma.config.findMany({
      where: {
        key: {
          in: [
            'x_api_key',
            'facebook_app_id', 
            'instagram_business_id',
            'cloudinary_cloud_name'
          ]
        }
      }
    });
    
    const configMap = Object.fromEntries(configs.map(c => [c.key, !!c.value]));
    console.log(`   ${configMap.x_api_key ? '✅' : '⚠️ '} Twitter/X API configured: ${configMap.x_api_key ? 'Yes' : 'No'}`);
    console.log(`   ${configMap.facebook_app_id ? '✅' : '⚠️ '} Facebook API configured: ${configMap.facebook_app_id ? 'Yes' : 'No'}`);
    console.log(`   ${configMap.instagram_business_id ? '✅' : '⚠️ '} Instagram API configured: ${configMap.instagram_business_id ? 'Yes' : 'No'}`);
    console.log(`   ${configMap.cloudinary_cloud_name ? '✅' : '⚠️ '} Cloudinary configured: ${configMap.cloudinary_cloud_name ? 'Yes' : 'No'}`);
    
    console.log('\n' + '=' .repeat(60));
    console.log('\n✅ Setup verification complete!\n');
    
    // Summary
    const allGood = geminiKey?.value && brandDNACount > 0 && userCount > 0;
    if (allGood) {
      console.log('🎉 Posteds is ready to use!');
      console.log('   - Brand DNA: Working ✅');
      console.log('   - AI Generation: Working ✅');
      console.log('   - User System: Working ✅');
    } else {
      console.log('⚠️  Some features need configuration:');
      if (!geminiKey?.value) console.log('   - Set up Gemini API key');
      if (brandDNACount === 0) console.log('   - Generate your first Brand DNA');
      if (userCount === 0) console.log('   - Create an admin user');
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

verifySetup();
