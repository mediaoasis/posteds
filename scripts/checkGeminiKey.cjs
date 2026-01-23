const { PrismaClient } = require('@prisma/client');
const { GoogleGenAI } = require('@google/genai');

const prisma = new PrismaClient();

async function checkGeminiKey() {
  try {
    console.log('🔍 Checking Gemini API configuration...\n');
    
    // 1. Check if key exists in database
    const config = await prisma.config.findUnique({ 
      where: { key: 'gemini_api_key' } 
    });
    
    if (!config) {
      console.log('❌ gemini_api_key NOT found in Config table');
      console.log('   Run: node scripts/seedAllConfig.js');
      process.exit(1);
    }
    
    console.log('✅ gemini_api_key found in database');
    console.log(`   Key length: ${config.value?.length || 0} characters`);
    console.log(`   Key preview: ${config.value?.substring(0, 25)}...`);
    console.log('');
    
    // 2. Test API initialization
    console.log('🧪 Testing Gemini API initialization...');
    try {
      const ai = new GoogleGenAI({ apiKey: config.value });
      console.log('✅ GoogleGenAI client initialized successfully');
      console.log('');
      
      // 3. Try to list available models
      console.log('📋 Attempting to list available models...');
      try {
        const response = await ai.models.list();
        console.log('✅ API connection successful!');
        console.log('');
        console.log('Available models:');
        if (response.models && response.models.length > 0) {
          response.models.forEach((model) => {
            console.log(`   - ${model.name} (${model.displayName})`);
            if (model.supportedGenerationMethods) {
              console.log(`     Supports: ${model.supportedGenerationMethods.join(', ')}`);
            }
          });
        } else {
          console.log('   No models returned (might need different API call)');
        }
      } catch (listError) {
        console.log('⚠️  Could not list models:', listError.message);
        console.log('');
        
        // 4. Try a simple generation request to test
        console.log('🧪 Testing simple content generation...');
        
        // Try alternative model names
        const modelsToTry = [
          'models/gemini-1.5-pro',
          'gemini-1.5-pro',
          'models/gemini-1.5-flash',
          'gemini-1.5-flash',
          'models/gemini-pro',
          'gemini-pro',
          'models/gemini-1.5-flash-latest',
          'gemini-1.5-flash-latest'
        ];
        
        console.log('🔄 Trying different model names...');
        let foundWorkingModel = false;
        for (const modelName of modelsToTry) {
          try {
            const testResponse = await ai.models.generateContent({
              model: modelName,
              contents: 'Say hello'
            });
            console.log(`✅ SUCCESS with model: "${modelName}"`);
            console.log(`   Response: ${testResponse.text?.substring(0, 100)}`);
            console.log(`   ⭐ USE THIS MODEL NAME IN YOUR CODE!`);
            foundWorkingModel = true;
            break;
          } catch (err) {
            console.log(`❌ Failed with "${modelName}": ${err.message}`);
          }
        }
        
        if (!foundWorkingModel) {
          console.log('');
          console.log('❌ No working model found!');
          console.log('   Check your API key or try upgrading @google/genai package');
        }
      }
    } catch (initError) {
      console.log('❌ Failed to initialize GoogleGenAI client');
      console.log('   Error:', initError.message);
      console.log('   This might indicate an invalid API key');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkGeminiKey();
