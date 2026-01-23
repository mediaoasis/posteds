/**
 * Production Setup Script for Posteds
 * Automates the complete production deployment process
 * 
 * Prerequisites:
 *   - PostgreSQL installed and running
 *   - .env.local file configured with DATABASE_URL pointing to 'posted' database
 *   - Node.js and npm installed
 * 
 * Usage:
 *   node scripts/setupProduction.js
 */

import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execAsync = promisify(exec);
const prisma = new PrismaClient();

// ANSI color codes for pretty output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  step: (msg) => console.log(`\n${colors.cyan}${colors.bright}▶ ${msg}${colors.reset}`),
  header: (msg) => console.log(`\n${colors.magenta}${'='.repeat(70)}${colors.reset}\n${colors.magenta}${colors.bright}${msg}${colors.reset}\n${colors.magenta}${'='.repeat(70)}${colors.reset}`)
};

// Track setup progress
const setupProgress = {
  steps: [],
  completed: 0,
  failed: 0,
  warnings: 0
};

function addStep(name, status, message = '') {
  setupProgress.steps.push({ name, status, message });
  if (status === 'success') setupProgress.completed++;
  if (status === 'error') setupProgress.failed++;
  if (status === 'warning') setupProgress.warnings++;
}

async function runCommand(command, description) {
  try {
    log.info(`Running: ${description}`);
    const { stdout, stderr } = await execAsync(command, { 
      cwd: process.cwd(),
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer for large outputs
    });
    
    if (stderr && !stderr.includes('warning')) {
      log.warning(`stderr: ${stderr}`);
    }
    
    return { success: true, stdout, stderr };
  } catch (error) {
    log.error(`Failed: ${description}`);
    log.error(error.message);
    return { success: false, error };
  }
}

async function checkPrerequisites() {
  log.header('CHECKING PREREQUISITES');
  
  // Check Node.js version
  log.step('Checking Node.js version');
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
  
  if (majorVersion >= 18) {
    log.success(`Node.js ${nodeVersion} ✓`);
    addStep('Node.js version', 'success', nodeVersion);
  } else {
    log.error(`Node.js ${nodeVersion} - Requires v18 or higher`);
    addStep('Node.js version', 'error', `${nodeVersion} (requires v18+)`);
    return false;
  }

  // Check .env.local exists
  log.step('Checking environment configuration');
  const envPath = path.join(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    log.success('.env.local found');
    addStep('.env.local file', 'success');
  } else {
    log.error('.env.local not found. Please create it from .env.example');
    addStep('.env.local file', 'error', 'File not found');
    return false;
  }

  // Check DATABASE_URL
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const dbUrlMatch = envContent.match(/DATABASE_URL\s*=\s*["']?([^"'\n]+)["']?/);
  
  if (dbUrlMatch && dbUrlMatch[1]) {
    const dbUrl = dbUrlMatch[1];
    if (dbUrl.includes('posted')) {
      log.success(`Database URL configured: ${dbUrl.split('@')[1] || 'localhost'}`);
      addStep('DATABASE_URL', 'success', 'Points to "posted" database');
    } else {
      log.warning('DATABASE_URL does not contain "posted" database name');
      addStep('DATABASE_URL', 'warning', 'May not be production database');
    }
  } else {
    log.error('DATABASE_URL not found in .env.local');
    addStep('DATABASE_URL', 'error', 'Not configured');
    return false;
  }

  // Check GEMINI_API_KEY
  const geminiMatch = envContent.match(/GEMINI_API_KEY\s*=\s*["']?([^"'\n]+)["']?/);
  if (geminiMatch && geminiMatch[1] && geminiMatch[1].length > 10) {
    log.success('GEMINI_API_KEY configured');
    addStep('GEMINI_API_KEY', 'success');
  } else {
    log.warning('GEMINI_API_KEY not configured - AI features will not work');
    addStep('GEMINI_API_KEY', 'warning', 'Not configured');
  }

  // Check Prisma CLI
  log.step('Checking Prisma CLI');
  const prismaCheck = await runCommand('npx prisma --version', 'Prisma version check');
  if (prismaCheck.success) {
    log.success('Prisma CLI available');
    addStep('Prisma CLI', 'success');
  } else {
    log.error('Prisma CLI not available');
    addStep('Prisma CLI', 'error');
    return false;
  }

  return true;
}

async function setupDatabase() {
  log.header('DATABASE SETUP');
  
  // Generate Prisma Client
  log.step('Generating Prisma Client');
  const generate = await runCommand('npx prisma generate', 'Generate Prisma Client');
  if (generate.success) {
    log.success('Prisma Client generated');
    addStep('Prisma Client generation', 'success');
  } else {
    log.error('Failed to generate Prisma Client');
    addStep('Prisma Client generation', 'error');
    return false;
  }

  // Run migrations
  log.step('Running database migrations');
  const migrate = await runCommand('npx prisma migrate deploy', 'Deploy migrations');
  if (migrate.success) {
    log.success('Database migrations completed');
    addStep('Database migrations', 'success');
  } else {
    log.error('Failed to run migrations');
    addStep('Database migrations', 'error');
    return false;
  }

  // Verify database connection
  log.step('Verifying database connection');
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    log.success('Database connection verified');
    addStep('Database connection', 'success');
  } catch (error) {
    log.error(`Database connection failed: ${error.message}`);
    addStep('Database connection', 'error', error.message);
    return false;
  }

  return true;
}

async function seedConfigurations() {
  log.header('SEEDING CONFIGURATIONS');
  
  const seeds = [
    {
      name: 'Core Configuration',
      script: 'node scripts/seedAllConfig.js',
      description: 'API keys, tokens, and app settings',
      required: true
    },
    {
      name: 'Header & Footer',
      script: 'node scripts/seedHeaderFooter.cjs',
      description: 'Navigation, branding, social links',
      required: true
    },
    {
      name: 'Policy Pages',
      script: 'node scripts/seedAllPoliciesContent.cjs',
      description: 'Terms, Privacy, Cookies, GDPR, Security',
      required: true
    },
    {
      name: 'FAQ Content',
      script: 'node scripts/seedFAQContent.cjs',
      description: 'Frequently asked questions',
      required: true
    },
    {
      name: 'Contact Page',
      script: 'node scripts/seedContactContent.cjs',
      description: 'Contact information and support',
      required: true
    },
    {
      name: 'Languages Page',
      script: 'node scripts/seedLanguagesContent.cjs',
      description: 'Language support information',
      required: true
    },
    {
      name: 'Email Logs (Optional)',
      script: 'node scripts/seedEmailLogs.js',
      description: 'Sample email logs for admin panel',
      required: false
    }
  ];

  for (const seed of seeds) {
    log.step(`Seeding: ${seed.name}`);
    log.info(seed.description);
    
    const result = await runCommand(seed.script, seed.name);
    
    if (result.success) {
      log.success(`${seed.name} seeded successfully`);
      addStep(`Seed: ${seed.name}`, 'success');
    } else {
      if (seed.required) {
        log.error(`Failed to seed ${seed.name} (REQUIRED)`);
        addStep(`Seed: ${seed.name}`, 'error', 'Required seed failed');
        return false;
      } else {
        log.warning(`Failed to seed ${seed.name} (Optional)`);
        addStep(`Seed: ${seed.name}`, 'warning', 'Optional seed skipped');
      }
    }
  }

  return true;
}

async function verifySetup() {
  log.header('VERIFYING SETUP');
  
  // Check Config table
  log.step('Verifying Config table');
  try {
    const configCount = await prisma.config.count();
    if (configCount > 0) {
      log.success(`Config table: ${configCount} entries`);
      addStep('Config table verification', 'success', `${configCount} entries`);
    } else {
      log.warning('Config table is empty');
      addStep('Config table verification', 'warning', 'Empty table');
    }
  } catch (error) {
    log.error(`Config table check failed: ${error.message}`);
    addStep('Config table verification', 'error', error.message);
  }

  // Check PageContent table
  log.step('Verifying PageContent table');
  try {
    const contentCount = await prisma.pageContent.count();
    if (contentCount > 0) {
      log.success(`PageContent table: ${contentCount} entries`);
      addStep('PageContent verification', 'success', `${contentCount} entries`);
    } else {
      log.warning('PageContent table is empty');
      addStep('PageContent verification', 'warning', 'Empty table');
    }
  } catch (error) {
    log.error(`PageContent table check failed: ${error.message}`);
    addStep('PageContent verification', 'error', error.message);
  }

  // Check for admin user
  log.step('Checking for admin user');
  try {
    const adminUser = await prisma.user.findFirst({
      where: { role: 'admin' }
    });
    
    if (adminUser) {
      log.success(`Admin user found: ${adminUser.username}`);
      addStep('Admin user check', 'success', adminUser.username);
    } else {
      log.warning('No admin user found - create one via signup with admin role');
      addStep('Admin user check', 'warning', 'No admin user');
    }
  } catch (error) {
    log.error(`Admin user check failed: ${error.message}`);
    addStep('Admin user check', 'error', error.message);
  }

  return true;
}

function printSummary() {
  log.header('SETUP SUMMARY');
  
  console.log(`\n${colors.bright}Setup Results:${colors.reset}`);
  console.log(`${colors.green}  ✓ Completed: ${setupProgress.completed}${colors.reset}`);
  console.log(`${colors.yellow}  ⚠ Warnings:  ${setupProgress.warnings}${colors.reset}`);
  console.log(`${colors.red}  ✗ Failed:    ${setupProgress.failed}${colors.reset}`);
  console.log(`  ${colors.cyan}━${colors.reset} Total:     ${setupProgress.steps.length}`);

  if (setupProgress.failed > 0) {
    console.log(`\n${colors.red}${colors.bright}Failed Steps:${colors.reset}`);
    setupProgress.steps
      .filter(s => s.status === 'error')
      .forEach(s => {
        console.log(`  ${colors.red}✗${colors.reset} ${s.name}`);
        if (s.message) console.log(`    ${colors.red}${s.message}${colors.reset}`);
      });
  }

  if (setupProgress.warnings > 0) {
    console.log(`\n${colors.yellow}${colors.bright}Warnings:${colors.reset}`);
    setupProgress.steps
      .filter(s => s.status === 'warning')
      .forEach(s => {
        console.log(`  ${colors.yellow}⚠${colors.reset} ${s.name}`);
        if (s.message) console.log(`    ${colors.yellow}${s.message}${colors.reset}`);
      });
  }

  console.log(`\n${colors.bright}Next Steps:${colors.reset}`);
  console.log('  1. Review configuration: npm run db:studio');
  console.log('  2. Create admin user if needed (via signup page)');
  console.log('  3. Update empty config values via admin panel');
  console.log('  4. Test email: npm run test:email');
  console.log('  5. Test Twitter: npm run test:twitter');
  console.log('  6. Start production server: npm run build && npm run preview');
  
  console.log(`\n${colors.bright}Production URLs:${colors.reset}`);
  console.log('  Frontend: http://localhost:5173 (after npm run dev)');
  console.log('  Backend:  http://localhost:3001 (after node server.js)');
  console.log('  API Docs: http://localhost:3001/api-docs');
  console.log('  DB Admin: http://localhost:5555 (after npm run db:studio)\n');
}

async function main() {
  const startTime = Date.now();
  
  console.log(`
${colors.magenta}╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║         ${colors.bright}Posteds - Production Setup${colors.reset}${colors.magenta}                    ║
║                                                                   ║
║  Automated setup for production deployment                       ║
║  Database: posted                                                 ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝${colors.reset}
  `);

  try {
    // Step 1: Check prerequisites
    const prereqsPassed = await checkPrerequisites();
    if (!prereqsPassed) {
      log.error('Prerequisites check failed. Please fix the issues above and try again.');
      process.exit(1);
    }

    // Step 2: Setup database
    const dbSetupPassed = await setupDatabase();
    if (!dbSetupPassed) {
      log.error('Database setup failed. Please check the errors above.');
      process.exit(1);
    }

    // Step 3: Seed configurations
    const seedingPassed = await seedConfigurations();
    if (!seedingPassed) {
      log.error('Seeding failed. Please check the errors above.');
      process.exit(1);
    }

    // Step 4: Verify setup
    await verifySetup();

    // Print summary
    printSummary();

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    if (setupProgress.failed === 0) {
      log.header(`✨ SETUP COMPLETED SUCCESSFULLY IN ${duration}s ✨`);
    } else {
      log.header(`⚠️  SETUP COMPLETED WITH ERRORS IN ${duration}s`);
      process.exit(1);
    }

  } catch (error) {
    log.error(`Fatal error during setup: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the setup
main();
