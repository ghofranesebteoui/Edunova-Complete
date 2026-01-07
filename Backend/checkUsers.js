const { pool } = require('./src/config/db');

async function checkUsers() {
  try {
    console.log('📋 Vérification des utilisateurs...\n');

    const [users] = await pool.query(`
      SELECT id, first_name, last_name, email, role, is_active, is_verified 
      FROM users 
      ORDER BY role, id
    `);

    console.log(`✅ ${users.length} utilisateurs trouvés:\n`);

    users.forEach(user => {
      console.log(`ID: ${user.id} | ${user.first_name} ${user.last_name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Rôle: ${user.role}`);
      console.log(`   Actif: ${user.is_active ? 'Oui' : 'Non'} | Vérifié: ${user.is_verified ? 'Oui' : 'Non'}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    process.exit(0);
  }
}

checkUsers();