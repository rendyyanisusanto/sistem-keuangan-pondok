// Test Supabase Connection
// Run: node scripts/testConnection.js

import dotenv from 'dotenv'
import { supabase } from '../src/api/supabase.js'

// Load environment variables
dotenv.config()

async function testConnection() {
  console.log('🔍 Testing Supabase Connection...\n')
  
  // Check environment variables
  console.log('📋 Environment Check:')
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  
  console.log('VITE_SUPABASE_URL:', url ? `✅ SET (${url.substring(0, 30)}...)` : '❌ NOT SET')
  console.log('VITE_SUPABASE_ANON_KEY:', key ? '✅ SET' : '❌ NOT SET')
  
  if (!url || !key) {
    console.log('\n❌ Environment variables not set!')
    console.log('💡 Create .env file in project root with:')
    console.log('   VITE_SUPABASE_URL=your_supabase_url')
    console.log('   VITE_SUPABASE_ANON_KEY=your_anon_key')
    process.exit(1)
  }
  console.log()

  try {
    // Test 1: Check if tables exist
    console.log('📊 Test 1: Checking tables...')
    const { data: roles, error: rolesError } = await supabase
      .from('roles')
      .select('count')
      .limit(1)
    
    if (rolesError) {
      console.error('❌ Error accessing roles table:', rolesError.message)
    } else {
      console.log('✅ Roles table accessible')
    }

    // Test 2: Count users
    console.log('\n👥 Test 2: Checking users...')
    const { data: users, error: usersError, count } = await supabase
      .from('users')
      .select('*', { count: 'exact' })
    
    if (usersError) {
      console.error('❌ Error accessing users table:', usersError.message)
    } else {
      console.log(`✅ Users table accessible. Total users: ${count}`)
      if (users) {
        console.log('\nUsers in database:')
        users.forEach(user => {
          console.log(`  - ${user.username} (${user.nama}) - Status: ${user.status}`)
        })
      }
    }

    // Test 3: Check admin user specifically
    console.log('\n🔍 Test 3: Checking admin user...')
    const { data: admin, error: adminError } = await supabase
      .from('users')
      .select('*, roles(nama)')
      .eq('username', 'admin')
      .single()
    
    if (adminError) {
      console.error('❌ Admin user not found:', adminError.message)
      console.log('\n💡 Solution: Run the SQL in setup-simple.sql file in Supabase SQL Editor')
    } else {
      console.log('✅ Admin user found!')
      console.log('  Username:', admin.username)
      console.log('  Name:', admin.nama)
      console.log('  Email:', admin.email)
      console.log('  Role ID:', admin.role_id)
      console.log('  Role Name:', admin.roles?.nama)
      console.log('  Status:', admin.status)
      console.log('  Password Hash Length:', admin.password.length, 'characters')
      console.log('  Password starts with:', admin.password.substring(0, 7))
    }

    // Test 4: Try login simulation
    console.log('\n🔐 Test 4: Simulating login...')
    const testUsername = 'admin'
    const { data: loginUser, error: loginError } = await supabase
      .from('users')
      .select('*, roles(nama)')
      .eq('username', testUsername)
      .eq('status', 'AKTIF')
      .single()
    
    if (loginError) {
      console.error('❌ Login simulation failed:', loginError.message)
    } else if (!loginUser) {
      console.error('❌ User not found or not active')
    } else {
      console.log('✅ Login check passed!')
      console.log('  User would be able to login')
      console.log('  Next step: Verify password with bcrypt.compare()')
    }

  } catch (error) {
    console.error('\n❌ Unexpected error:', error.message)
  }

  console.log('\n' + '='.repeat(50))
  console.log('🎯 Next Steps:')
  console.log('1. If tables not found: Run setup-simple.sql in Supabase')
  console.log('2. If admin not found: Run troubleshooting.sql')
  console.log('3. If env vars not set: Create .env file with Supabase credentials')
  console.log('4. Try login at http://localhost:5173')
  console.log('='.repeat(50))
}

testConnection()
