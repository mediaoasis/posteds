import { PrismaClient } from '@prisma/client';
import readline from 'readline';
import fs from 'fs';
import path from 'path';

async function promptUser(query, defaultValue = '') {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer || defaultValue);
    });
  });
}

async function createDatabase() {
  try {
    console.log('\n' + '='.repeat(60));
    console.log('🗄️  DATABASE SETUP');
    console.log('='.repeat(60) + '\n');

    let user, password, host, port, database, databaseUrl;
    const existingUrl = process.env.DATABASE_URL;
    
    if (existingUrl) {
      // Parse existing URL
      const urlMatch = existingUrl.match(/postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
      
      if (urlMatch) {
        [, user, password, host, port, database] = urlMatch;
        databaseUrl = existingUrl;
        
        console.log('✅ Found existing configuration in .env file:\n');
        console.log(`   📍 Host: ${host}:${port}`);
        console.log(`   👤 User: ${user}`);
        console.log(`   💾 Database: ${database}\n`);
        
        const useExisting = await promptUser('❓ Use this configuration? [Y/n]: ', 'y');
        
        if (useExisting.toLowerCase() === 'n') {
          console.log('\n📝 Enter new database configuration:\n');
          
          host = await promptUser('PostgreSQL Host [localhost]: ', 'localhost');
          port = await promptUser('PostgreSQL Port [5432]: ', '5432');
          user = await promptUser('PostgreSQL Username [postgres]: ', 'postgres');
          password = await promptUser('PostgreSQL Password: ', '');
          
          if (!password) {
            console.error('\n❌ Password is required!\n');
            process.exit(1);
          }
          
          database = await promptUser('Database Name [posted]: ', 'posted');
          
          databaseUrl = `postgresql://${user}:${password}@${host}:${port}/${database}`;
          
          console.log('');
          const saveToEnv = await promptUser('💾 Save to .env file? [Y/n]: ', 'y');
          
          if (saveToEnv.toLowerCase() !== 'n') {
            const envPath = path.join(process.cwd(), '.env');
            let envContent = '';
            
            if (fs.existsSync(envPath)) {
              envContent = fs.readFileSync(envPath, 'utf-8');
              if (envContent.includes('DATABASE_URL=')) {
                envContent = envContent.replace(/DATABASE_URL=.*/g, `DATABASE_URL="${databaseUrl}"`);
              } else {
                envContent += `\nDATABASE_URL="${databaseUrl}"\n`;
              }
            } else {
              envContent = `DATABASE_URL="${databaseUrl}"\n`;
            }
            
            fs.writeFileSync(envPath, envContent);
            console.log('\n✅ Configuration saved to .env file');
          }
        } else {
          console.log('\n✅ Using existing configuration');
        }
      } else {
        console.error('❌ Invalid DATABASE_URL format in .env');
        console.log('   Expected: postgresql://user:password@host:port/database\n');
        process.exit(1);
      }
    } else {
      console.log('⚠️  No DATABASE_URL found in environment\n');
      console.log('📝 Enter database configuration:\n');
      
      host = await promptUser('PostgreSQL Host [localhost]: ', 'localhost');
      port = await promptUser('PostgreSQL Port [5432]: ', '5432');
      user = await promptUser('PostgreSQL Username [postgres]: ', 'postgres');
      password = await promptUser('PostgreSQL Password: ', '');
      
      if (!password) {
        console.error('\n❌ Password is required!\n');
        process.exit(1);
      }
      
      database = await promptUser('Database Name [posted]: ', 'posted');
      
      databaseUrl = `postgresql://${user}:${password}@${host}:${port}/${database}`;
      
      console.log('');
      const saveToEnv = await promptUser('💾 Save to .env file? [Y/n]: ', 'y');
      
      if (saveToEnv.toLowerCase() !== 'n') {
        const envPath = path.join(process.cwd(), '.env');
        let envContent = '';
        
        if (fs.existsSync(envPath)) {
          envContent = fs.readFileSync(envPath, 'utf-8');
          if (envContent.includes('DATABASE_URL=')) {
            envContent = envContent.replace(/DATABASE_URL=.*/g, `DATABASE_URL="${databaseUrl}"`);
          } else {
            envContent += `\nDATABASE_URL="${databaseUrl}"\n`;
          }
        } else {
          envContent = `DATABASE_URL="${databaseUrl}"\n`;
        }
        
        fs.writeFileSync(envPath, envContent);
        console.log('\n✅ Configuration saved to .env file');
      }
    }

    console.log('\n' + '-'.repeat(60));
    console.log('🔧 Connecting to PostgreSQL...');
    console.log(`   📍 ${host}:${port}`);
    console.log(`   👤 ${user}`);
    console.log(`   💾 ${database}`);
    console.log('-'.repeat(60) + '\n');

    // Create connection URL for postgres database
    const adminUrl = `postgresql://${user}:${password}@${host}:${port}/postgres`;

    try {
      // Check if target database exists
      const prisma = new PrismaClient({
        datasources: { db: { url: databaseUrl } }
      });

      await prisma.$connect();
      console.log(`✅ Database "${database}" already exists and is accessible\n`);
      await prisma.$disconnect();
      process.exit(0);

    } catch (error) {
      // Database doesn't exist, create it
      console.log(`⚠️  Database "${database}" does not exist. Creating...\n`);

      try {
        const adminPrisma = new PrismaClient({
          datasources: { db: { url: adminUrl } }
        });

        await adminPrisma.$connect();
        await adminPrisma.$executeRawUnsafe(`CREATE DATABASE "${database}"`);
        
        console.log(`✅ Database "${database}" created successfully!\n`);
        
        await adminPrisma.$disconnect();
        process.exit(0);

      } catch (createError) {
        if (createError.message.includes('already exists')) {
          console.log(`✅ Database "${database}" already exists\n`);
          process.exit(0);
        }
        
        console.error('❌ Failed to create database:', createError.message);
        console.log('\n💡 Try manually:');
        console.log(`   createdb -U ${user} -h ${host} -p ${port} ${database}\n`);
        process.exit(1);
      }
    }

  } catch (error) {
    console.error('\n❌ Database setup failed:', error.message);
    console.log('');
    process.exit(1);
  }
}

// Run
createDatabase();

export default createDatabase;
