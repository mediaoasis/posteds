const fetch = require('node-fetch');

const TEST_USER_ID = '82186423-9f53-4693-85f9-58810c6d0013';
const BACKEND_URL = 'http://localhost:3001';

async function testBrandDNACreation() {
  try {
    console.log('🧪 Testing Brand DNA creation...\n');
    
    // 1. Get auth token
    console.log('1️⃣ Getting auth token...');
    const loginRes = await fetch(`${BACKEND_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin', // Change if needed
        password: 'admin123' // Change if needed
      })
    });
    
    if (!loginRes.ok) {
      console.log('❌ Login failed. Make sure server is running and credentials are correct.');
      return;
    }
    
    const loginData = await loginRes.json();
    console.log('✅ Logged in as:', loginData.username);
    console.log('   User ID:', loginData.userId);
    console.log('   Credits:', loginData.credits);
    const token = loginData.token;
    const userId = loginData.userId;
    
    // 2. Generate Brand DNA
    console.log('\n2️⃣ Generating Brand DNA...');
    const brandDNARes = await fetch(`${BACKEND_URL}/api/brand-dna`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        userId: userId,
        pastPosts: 'I love sharing tech tips and coding tutorials. My audience is developers who want to level up their skills. I keep things practical and actionable.'
      })
    });
    
    console.log('   Response status:', brandDNARes.status);
    const brandDNAData = await brandDNARes.json();
    
    if (!brandDNARes.ok) {
      console.log('❌ Brand DNA generation failed:', brandDNAData);
      return;
    }
    
    console.log('✅ Brand DNA generated!');
    console.log('   Voice:', brandDNAData.voice);
    console.log('   Audience:', brandDNAData.audienceType);
    console.log('   Credits remaining:', brandDNAData.credits);
    
    // 3. Verify it was saved
    console.log('\n3️⃣ Verifying Brand DNA was saved...');
    const getRes = await fetch(`${BACKEND_URL}/api/brand-dna/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('   Response status:', getRes.status);
    
    if (getRes.ok) {
      const savedData = await getRes.json();
      console.log('✅ Brand DNA found in database!');
      console.log('   Voice:', savedData.dna.voice);
      console.log('   Created:', savedData.dna.createdAt);
    } else {
      console.log('❌ Brand DNA NOT found in database!');
      console.log('   This means saving failed.');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testBrandDNACreation();
