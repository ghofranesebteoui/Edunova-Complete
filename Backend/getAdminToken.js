const jwt = require('jsonwebtoken');
require('dotenv').config();

// Générer un token admin pour les tests
const adminUser = {
  id: 1,
  email: 'admin@edunova.tn',
  role: 'admin'
};

const token = jwt.sign(adminUser, process.env.JWT_SECRET || 'your-secret-key', {
  expiresIn: '24h'
});

console.log('🔑 Token admin généré:');
console.log(token);
console.log('\n📋 Utilisez ce token pour tester l\'API:');
console.log(`Authorization: Bearer ${token}`);