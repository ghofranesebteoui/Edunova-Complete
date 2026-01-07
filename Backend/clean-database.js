require('dotenv').config();
const mysql = require('mysql2/promise');

async function cleanDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'edunova'
  });

  try {
    console.log('🧹 Nettoyage de la base de données...\n');

    // Désactiver les contraintes de clés étrangères temporairement
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');

    // Supprimer les données de test (garder les admins)
    console.log('1️⃣  Suppression des sessions...');
    await connection.query('TRUNCATE TABLE user_sessions');
    console.log('✅ Sessions supprimées\n');

    console.log('2️⃣  Suppression des notifications...');
    await connection.query('TRUNCATE TABLE notifications');
    console.log('✅ Notifications supprimées\n');

    console.log('3️⃣  Suppression des messages...');
    await connection.query('TRUNCATE TABLE messages');
    console.log('✅ Messages supprimés\n');

    console.log('4️⃣  Suppression des badges étudiants...');
    await connection.query('TRUNCATE TABLE student_badges');
    console.log('✅ Badges étudiants supprimés\n');

    console.log('5️⃣  Suppression des réponses de quiz...');
    await connection.query('TRUNCATE TABLE quiz_answers');
    console.log('✅ Réponses supprimées\n');

    console.log('6️⃣  Suppression des soumissions...');
    await connection.query('TRUNCATE TABLE assignment_submissions');
    console.log('✅ Soumissions supprimées\n');

    console.log('7️⃣  Suppression des questions de quiz...');
    await connection.query('TRUNCATE TABLE quiz_questions');
    console.log('✅ Questions supprimées\n');

    console.log('8️⃣  Suppression des quiz...');
    await connection.query('TRUNCATE TABLE assignments');
    console.log('✅ Quiz supprimés\n');

    console.log('9️⃣  Suppression des inscriptions...');
    await connection.query('TRUNCATE TABLE course_enrollments');
    console.log('✅ Inscriptions supprimées\n');

    console.log('🔟 Suppression du contenu des cours...');
    await connection.query('TRUNCATE TABLE course_contents');
    console.log('✅ Contenu supprimé\n');

    console.log('1️⃣1️⃣  Suppression des cours...');
    await connection.query('DELETE FROM courses');
    console.log('✅ Cours supprimés\n');

    console.log('1️⃣2️⃣  Suppression des utilisateurs (sauf admins)...');
    await connection.query(`DELETE FROM users WHERE role != 'admin'`);
    console.log('✅ Utilisateurs supprimés (admins conservés)\n');

    // Réactiver les contraintes
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    // Réinitialiser les auto-increment
    const tables = [
      'users', 'courses', 'course_contents', 'course_enrollments',
      'assignments', 'quiz_questions', 'assignment_submissions', 'quiz_answers',
      'student_badges', 'messages', 'notifications', 'user_sessions'
    ];

    console.log('🔄 Réinitialisation des compteurs...');
    for (const table of tables) {
      await connection.query(`ALTER TABLE ${table} AUTO_INCREMENT = 1`);
    }
    console.log('✅ Compteurs réinitialisés\n');

    console.log('========================================');
    console.log('✨ NETTOYAGE TERMINÉ!');
    console.log('========================================\n');
    console.log('La base de données est maintenant propre.');
    console.log('Vous pouvez relancer le seed avec: npm run seed\n');

  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

cleanDatabase();
