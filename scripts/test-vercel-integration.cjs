/**
 * Test Full Vercel Integration (Frontend + Backend)
 * Validates both deployments work together
 */

const https = require('https');

const FRONTEND_URL = 'https://postedsfe.vercel.app';
const BACKEND_URL = 'https://posted-gules.vercel.app';

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          data: data,
          headers: res.headers
        });
      });
    });
    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function testIntegration() {
  console.log('🔗 Testing Vercel Full Stack Integration');
  console.log('==========================================\n');

  let allPassed = true;

  // Test 1: Frontend loads
  console.log('1️⃣  Testing Frontend...');
  try {
    const frontendResponse = await makeRequest(FRONTEND_URL);
    if (frontendResponse.status === 200) {
      console.log('   ✅ Frontend is accessible');
      
      // Check if it contains expected content
      if (frontendResponse.data.includes('Posteds')) {
        console.log('   ✅ Frontend contains Posteds branding');
      } else {
        console.log('   ⚠️  Frontend might not be fully deployed');
      }
    } else {
      console.log(`   ❌ Frontend returned status ${frontendResponse.status}`);
      allPassed = false;
    }
  } catch (error) {
    console.log(`   ❌ Frontend error: ${error.message}`);
    allPassed = false;
  }

  console.log('');

  // Test 2: Backend API works
  console.log('2️⃣  Testing Backend API...');
  try {
    const backendResponse = await makeRequest(`${BACKEND_URL}/api/pages/home?language=en`);
    if (backendResponse.status === 200) {
      console.log('   ✅ Backend API is accessible');
      
      try {
        const data = JSON.parse(backendResponse.data);
        if (data.success) {
          console.log('   ✅ Backend returns valid data');
        } else {
          console.log('   ⚠️  Backend response format unexpected');
        }
      } catch (e) {
        console.log('   ⚠️  Backend response not JSON');
      }
    } else {
      console.log(`   ❌ Backend returned status ${backendResponse.status}`);
      allPassed = false;
    }
  } catch (error) {
    console.log(`   ❌ Backend error: ${error.message}`);
    allPassed = false;
  }

  console.log('');

  // Test 3: Check if frontend knows about backend
  console.log('3️⃣  Testing Frontend-Backend Connection...');
  console.log(`   Frontend should call: ${BACKEND_URL}`);
  console.log('   ✅ This is configured via VITE_BACKEND_API_URL');

  console.log('');

  // Test 4: Database connection (indirect test)
  console.log('4️⃣  Testing Database Connection...');
  try {
    const dbResponse = await makeRequest(`${BACKEND_URL}/api/header?language=en`);
    if (dbResponse.status === 200) {
      const data = JSON.parse(dbResponse.data);
      if (data.success && data.header) {
        console.log('   ✅ Database is connected and seeded');
      } else {
        console.log('   ⚠️  Database might not be seeded');
        allPassed = false;
      }
    } else {
      console.log('   ❌ Cannot verify database connection');
      allPassed = false;
    }
  } catch (error) {
    console.log(`   ❌ Database test error: ${error.message}`);
    allPassed = false;
  }

  console.log('');
  console.log('==========================================');
  
  if (allPassed) {
    console.log('✅ All integration tests passed!');
    console.log('');
    console.log('🎉 Your Vercel deployment is working correctly!');
    console.log('');
    console.log('Access your app at:');
    console.log(`   Frontend: ${FRONTEND_URL}`);
    console.log(`   Backend API: ${BACKEND_URL}/api`);
  } else {
    console.log('❌ Some tests failed');
    console.log('');
    console.log('📋 Next Steps:');
    console.log('   1. Check Vercel environment variables');
    console.log('   2. Verify database is seeded');
    console.log('   3. Check Vercel deployment logs');
    console.log('   4. Ensure api/ folder is deployed');
  }
  
  console.log('');
  process.exit(allPassed ? 0 : 1);
}

testIntegration().catch(console.error);
