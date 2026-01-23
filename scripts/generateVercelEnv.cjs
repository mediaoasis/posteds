// Script to generate Vercel environment variables from .env.credentials
const fs = require('fs');
const path = require('path');

console.log('📋 Vercel Environment Variables Configuration\n');
console.log('Copy these commands to add environment variables to Vercel:\n');
console.log('Option 1: Via Vercel CLI (recommended)');
console.log('==========================================\n');

// Read .env.credentials
const envPath = path.join(__dirname, '..', '.env.credentials');
const envContent = fs.readFileSync(envPath, 'utf-8');

const lines = envContent.split('\n');
const vars = [];

lines.forEach(line => {
  // Skip comments and empty lines
  if (line.trim().startsWith('#') || !line.trim() || !line.includes('=')) {
    return;
  }
  
  const [key, ...valueParts] = line.split('=');
  const value = valueParts.join('=').trim();
  
  if (key && value) {
    vars.push({ key: key.trim(), value });
  }
});

// Filter out local-only variables
const excludeKeys = ['VITE_BACKEND_API_URL', 'BACKEND_API_URL', 'BACKEND_URL'];
const productionVars = vars.filter(v => !excludeKeys.includes(v.key));

console.log('# Install Vercel CLI if you haven\'t:');
console.log('npm i -g vercel\n');

console.log('# Login to Vercel:');
console.log('vercel login\n');

console.log('# Link your project:');
console.log('vercel link\n');

console.log('# Add environment variables (run these commands):\n');

productionVars.forEach(({ key, value }) => {
  // Escape quotes in values
  const escapedValue = value.replace(/"/g, '\\"');
  console.log(`vercel env add ${key} production`);
  console.log(`# Enter: ${escapedValue}\n`);
});

console.log('\n\nOption 2: Via Vercel Dashboard');
console.log('==========================================\n');
console.log('1. Go to: https://vercel.com/dashboard');
console.log('2. Select your project');
console.log('3. Settings → Environment Variables\n');
console.log('Add these key-value pairs:\n');

productionVars.forEach(({ key, value }) => {
  console.log(`${key}=${value}`);
});

console.log('\n\nOption 3: Bulk Import JSON');
console.log('==========================================\n');

const jsonVars = {};
productionVars.forEach(({ key, value }) => {
  jsonVars[key] = value;
});

console.log(JSON.stringify(jsonVars, null, 2));

console.log('\n\n✅ Total variables to add:', productionVars.length);
console.log('\n⚠️  Important: Make sure to add DATABASE_URL from Supabase!');
