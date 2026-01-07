// Script pour vérifier la structure des tables
require('dotenv').config();
const { pool } = require('./src/config/db');

async function checkTableStructure() {
  try {
    console.log('🔍 Vérification de la structure des tables...\n');

    // Vérifier la structure de la table users
    console.log('1. Structure de la table users:');
    const [usersColumns] = await pool.query('DESCRIBE users');
    usersColumns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? col.Key : ''}`);
    });

    // Vérifier la structure de la table courses
    console.log('\n2. Structure de la table courses:');
    const [coursesColumns] = await pool.query('DESCRIBE courses');
    coursesColumns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? col.Key : ''}`);
    });

    // Vérifier la structure de la table course_enrollments
    console.log('\n3. Structure de la table course_enrollments:');
    const [enrollmentsColumns] = await pool.query('DESCRIBE course_enrollments');
    enrollmentsColumns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? col.Key : ''}`);
    });

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await pool.end();
  }
}

checkTableStructure();