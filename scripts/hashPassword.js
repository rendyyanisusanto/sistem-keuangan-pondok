// Script untuk generate hashed password
// Jalankan dengan: node scripts/hashPassword.js

import bcrypt from 'bcryptjs'

const passwords = {
  admin: 'admin123',
  bendahara: 'bendahara123',
  pimpinan: 'pimpinan123',
  operator: 'operator123'
}

async function generateHashes() {
  console.log('Generating password hashes...\n')
  
  for (const [username, password] of Object.entries(passwords)) {
    const salt = await bcrypt.genSalt(10)
    const hash = await bcrypt.hash(password, salt)
    console.log(`Username: ${username}`)
    console.log(`Password: ${password}`)
    console.log(`Hash: ${hash}`)
    console.log('---')
  }
}

generateHashes()
