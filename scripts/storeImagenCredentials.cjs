const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function storeImagenCredentials() {
  console.log('🔐 Storing Imagen API credentials in database...\n');
  
  try {
    // Read the JSON key file from credentials folder
    const keyPath = path.join(__dirname, '..', 'credentials', 'google-cloud-key.json');
    
    if (!fs.existsSync(keyPath)) {
      console.error('❌ Key file not found at:', keyPath);
      console.log('💡 Please copy your Google Cloud service account JSON key to:');
      console.log('   credentials/google-cloud-key.json');
      console.log('\n📝 Instructions:');
      console.log('   1. Copy your service account JSON key file');
      console.log('   2. Rename it to: google-cloud-key.json');
      console.log('   3. Place it in the credentials/ folder');
      return;
    }
    
    const keyFile = fs.readFileSync(keyPath, 'utf8');
    const keyData = JSON.parse(keyFile);
    
    // Store full credentials JSON
    await prisma.config.upsert({
      where: { key: 'google_cloud_credentials' },
      create: { 
        key: 'google_cloud_credentials', 
        value: keyFile
      },
      update: { value: keyFile }
    });
    console.log('✅ Stored google_cloud_credentials');
    
    // Store project ID
    await prisma.config.upsert({
      where: { key: 'google_cloud_project_id' },
      create: { 
        key: 'google_cloud_project_id', 
        value: keyData.project_id
      },
      update: { value: keyData.project_id }
    });
    console.log('✅ Stored google_cloud_project_id:', keyData.project_id);
    
    // Store region (default: us-central1)
    await prisma.config.upsert({
      where: { key: 'google_cloud_region' },
      create: { 
        key: 'google_cloud_region', 
        value: 'us-central1'
      },
      update: { value: 'us-central1' }
    });
    console.log('✅ Stored google_cloud_region: us-central1');
    
    // Store client email for reference
    await prisma.config.upsert({
      where: { key: 'google_cloud_client_email' },
      create: { 
        key: 'google_cloud_client_email', 
        value: keyData.client_email
      },
      update: { value: keyData.client_email }
    });
    console.log('✅ Stored google_cloud_client_email:', keyData.client_email);
    
    console.log('\n🎉 Imagen API credentials stored successfully!');
    console.log('📊 Configuration summary:');
    console.log('   - Project ID:', keyData.project_id);
    console.log('   - Service Account:', keyData.client_email);
    console.log('   - Region: us-central1');
    console.log('\n💡 Next steps:');
    console.log('   1. Install package: npm install @google-cloud/aiplatform');
    console.log('   2. Test the integration: node scripts/testImagen.cjs');
    
  } catch (error) {
    console.error('❌ Error storing credentials:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

storeImagenCredentials();
