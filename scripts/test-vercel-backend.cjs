/**
 * Test Vercel Backend API Deployment
 * Tests all critical endpoints to validate environment variables
 */

const https = require('https');

const BACKEND_URL = 'https://posted-gules.vercel.app';

// Test endpoints
const tests = [
  {
    name: 'Health Check',
    endpoint: '/api/pages/home?language=en',
    method: 'GET',
    expectedStatus: 200,
    critical: true
  },
  {
    name: 'SEO Config',
    endpoint: '/api/seo/home?language=en',
    method: 'GET',
    expectedStatus: 200,
    critical: true
  },
  {
    name: 'Header Content',
    endpoint: '/api/header?language=en',
    method: 'GET',
    expectedStatus: 200,
    critical: true
  },
  {
    name: 'Footer Content',
    endpoint: '/api/footer?language=en',
    method: 'GET',
    expectedStatus: 200,
    critical: true
  },
  {
    name: 'Pricing Plans',
    endpoint: '/api/pricing-plans?language=en',
    method: 'GET',
    expectedStatus: 200,
    critical: true
  }
];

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

async function runTests() {
  console.log('🧪 Testing Vercel Backend Deployment');
  console.log('=====================================\n');
  console.log(`Backend URL: ${BACKEND_URL}\n`);

  let passed = 0;
  let failed = 0;
  const errors = [];

  for (const test of tests) {
    const url = `${BACKEND_URL}${test.endpoint}`;
    process.stdout.write(`Testing ${test.name}... `);

    try {
      const response = await makeRequest(url);
      
      if (response.status === test.expectedStatus) {
        console.log('✅ PASS');
        passed++;
        
        // Try to parse response
        try {
          const json = JSON.parse(response.data);
          if (json.success !== undefined) {
            console.log(`   Response: success=${json.success}`);
          }
        } catch (e) {
          // Not JSON, that's ok
        }
      } else {
        console.log(`❌ FAIL (Status: ${response.status})`);
        failed++;
        if (test.critical) {
          errors.push({
            test: test.name,
            expected: test.expectedStatus,
            actual: response.status,
            url: test.endpoint
          });
        }
      }
    } catch (error) {
      console.log(`❌ ERROR: ${error.message}`);
      failed++;
      if (test.critical) {
        errors.push({
          test: test.name,
          error: error.message,
          url: test.endpoint
        });
      }
    }
  }

  console.log('\n=====================================');
  console.log(`Results: ${passed} passed, ${failed} failed`);
  console.log('=====================================\n');

  if (errors.length > 0) {
    console.log('❌ Critical Issues Found:\n');
    errors.forEach((err, i) => {
      console.log(`${i + 1}. ${err.test}`);
      console.log(`   Endpoint: ${err.url}`);
      if (err.error) {
        console.log(`   Error: ${err.error}`);
      } else {
        console.log(`   Expected: ${err.expected}, Got: ${err.actual}`);
      }
      console.log('');
    });

    console.log('💡 Possible Causes:');
    console.log('   1. Environment variables missing in Vercel');
    console.log('   2. Database not seeded');
    console.log('   3. Prisma Client not generated during build');
    console.log('   4. api/index.js not deployed\n');
  } else if (failed === 0) {
    console.log('✅ All tests passed! Backend is working correctly.\n');
  }

  process.exit(errors.length > 0 ? 1 : 0);
}

runTests().catch(console.error);
