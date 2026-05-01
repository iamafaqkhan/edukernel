#!/usr/bin/env node

/**
 * Supabase Migration Helper Script
 * 
 * This script applies SQL migrations to your Supabase project.
 * 
 * Usage:
 *   node scripts/apply-migrations.js [migration-file]
 * 
 * Examples:
 *   node scripts/apply-migrations.js
 *   node scripts/apply-migrations.js supabase/migrations/001_initial_schema.sql
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Error: Missing Supabase credentials');
  console.error('   Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

// Create Supabase client with service role for admin operations
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function applyMigration(filePath) {
  console.log(`📄 Applying migration: ${filePath}`);
  
  try {
    const sql = fs.readFileSync(filePath, 'utf8');
    
    // Split SQL into statements (basic parsing)
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--') && !s.startsWith('/*'));
    
    console.log(`   Found ${statements.length} SQL statements`);
    
    // Execute via Supabase RPC (requires exec_sql function)
    // Alternative: Use direct PostgreSQL connection
    const { error } = await supabase.rpc('exec_sql', { sql });
    
    if (error) {
      // If exec_sql doesn't exist, try direct query
      console.log('   ⚠️  exec_sql RPC not found, trying direct execution...');
      
      // For Supabase, we can't run arbitrary SQL via REST without a stored procedure
      // So we'll provide instructions
      console.log('\n⚠️  Cannot execute migration automatically via REST API.');
      console.log('   Please run this SQL manually in the Supabase SQL Editor:\n');
      console.log('='.repeat(60));
      console.log(sql);
      console.log('='.repeat(60));
      
      return false;
    }
    
    console.log('✅ Migration applied successfully');
    return true;
    
  } catch (err) {
    console.error(`❌ Error reading migration file: ${err.message}`);
    return false;
  }
}

async function listMigrations() {
  const migrationsDir = path.join(__dirname, '..', 'supabase', 'migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.log('⚠️  No migrations directory found');
    return [];
  }
  
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();
  
  return files.map(f => path.join(migrationsDir, f));
}

async function main() {
  console.log('🚀 Edu-Kernel Migration Helper\n');
  
  const args = process.argv.slice(2);
  let migrationFiles = [];
  
  if (args.length > 0) {
    // Use provided file
    migrationFiles = args.map(arg => path.resolve(arg));
  } else {
    // Find all migrations
    migrationFiles = await listMigrations();
  }
  
  if (migrationFiles.length === 0) {
    console.log('ℹ️  No migration files found');
    console.log('   Create migrations in: supabase/migrations/');
    process.exit(0);
  }
  
  console.log(`Found ${migrationFiles.length} migration(s):\n`);
  migrationFiles.forEach(f => console.log(`   - ${path.basename(f)}`));
  console.log();
  
  // Apply migrations
  let applied = 0;
  let failed = 0;
  
  for (const file of migrationFiles) {
    const success = await applyMigration(file);
    if (success) applied++;
    else failed++;
    console.log();
  }
  
  console.log('='.repeat(60));
  console.log(`✅ Applied: ${applied} | ❌ Failed: ${failed} | 📊 Total: ${migrationFiles.length}`);
  console.log('='.repeat(60));
  
  if (failed > 0) {
    console.log('\n⚠️  Some migrations could not be applied automatically.');
    console.log('   Please run them manually in the Supabase SQL Editor:');
    console.log(`   ${SUPABASE_URL.replace('.co', '.co/project/_/sql')}`);
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
