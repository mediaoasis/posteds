const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkImagenConfig() {
  try {
    console.log('🔍 Checking Google Cloud/Imagen configuration in database...\n');
    
    const configs = await prisma.config.findMany({
      where: {
        key: {
          startsWith: 'google_cloud'
        }
      }
    });
    
    console.log(`Found ${configs.length} Google Cloud config entries:\n`);
    
    configs.forEach(config => {
      const valuePreview = config.value 
        ? (config.value.length > 100 ? `${config.value.substring(0, 100)}...` : config.value)
        : 'NULL';
      console.log(`✓ ${config.key}: ${valuePreview}`);
    });
    
    // Check required keys
    const requiredKeys = [
      'google_cloud_credentials',
      'google_cloud_project_id',
      'google_cloud_region',
      'google_cloud_client_email'
    ];
    
    console.log('\n📋 Required configuration status:');
    for (const key of requiredKeys) {
      const found = configs.find(c => c.key === key);
      if (found && found.value) {
        console.log(`  ✅ ${key}`);
      } else {
        console.log(`  ❌ ${key} - MISSING`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkImagenConfig();
