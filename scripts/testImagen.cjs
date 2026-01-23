const { generateImageWithImagen } = require('../services/imagen.service.cjs');

async function testImagen() {
  console.log('🧪 Testing Imagen API Integration\n');
  console.log('=' .repeat(60));
  
  try {
    // Test prompt
    const prompt = 'A professional social media post image featuring a modern laptop and coffee cup on a clean desk, minimalist style, bright natural lighting, professional photography, high quality';
    
    console.log('\n📝 Test Prompt:');
    console.log('  ', prompt);
    console.log('\n⏳ Generating image (this may take 10-30 seconds)...\n');
    
    const startTime = Date.now();
    
    // Generate image
    const imageDataUrl = await generateImageWithImagen(prompt, '1:1');
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log('\n' + '=' .repeat(60));
    console.log('✅ SUCCESS! Image generated in', duration, 'seconds');
    console.log('\n📊 Image Details:');
    console.log('   - Format: PNG');
    console.log('   - Size:', (imageDataUrl.length / 1024).toFixed(2), 'KB');
    console.log('   - Data URL length:', imageDataUrl.length, 'characters');
    console.log('   - Preview:', imageDataUrl.substring(0, 80) + '...');
    
    console.log('\n💰 Cost Estimate:');
    console.log('   - Model: Imagen 4 Fast');
    console.log('   - Cost per image: $0.02');
    console.log('   - Your $300 credit can generate: ~15,000 images');
    
    console.log('\n🎉 Imagen integration is working perfectly!');
    console.log('💡 Next step: Integrate with Posteds post generation');
    
  } catch (error) {
    console.error('\n❌ Test Failed:', error.message);
    console.error('\n🔍 Troubleshooting:');
    console.error('   1. Ensure Vertex AI API is enabled in Google Cloud Console');
    console.error('   2. Verify service account has "Vertex AI User" role');
    console.error('   3. Check if you have billing enabled');
    console.error('   4. Confirm project ID is correct');
    console.error('\n📚 Full error:', error);
  }
}

testImagen();
