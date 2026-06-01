const db = require('./config/db');
const bcrypt = require('bcryptjs');

async function fix() {
  const hash = await bcrypt.hash('password123', 10);
  
  await db.execute("UPDATE users SET name='Krishna', password=? WHERE email='user@example.com'", [hash]);
  await db.execute("UPDATE users SET name='Karan',   password=? WHERE email='manager@example.com'", [hash]);
  await db.execute("UPDATE users SET name='Ajay',    password=? WHERE email='admin@example.com'", [hash]);
  
  console.log('✅ Names and passwords updated!');
  process.exit();
}

fix();