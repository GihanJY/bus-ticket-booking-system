// backend/hash-password.js
const bcrypt = require('bcrypt');

const password = process.argv[2] || 'admin123';

bcrypt.hash(password, 10, (err, hash) => {
  if (err) {
    console.error('Error:', err);
    return;
  }
  console.log('Password:', password);
  console.log('Hash:', hash);
  console.log('\nSQL Command:');
  console.log(`INSERT INTO users (email, password, first_name, last_name, role) VALUES ('admin@example.com', '${hash}', 'Admin', 'User', 'admin');`);
});