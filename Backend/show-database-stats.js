require('dotenv').config();
const mysql = require('mysql2/promise');

async function showDatabaseStats() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'edunova'
  });

  try {
    console.log('\n========================================');
    console.log('   📊 STATISTIQUES BASE DE DONNÉES');
    console.log('========================================\n');

    // Statistiques générales
    const [general] = await connection.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students,
        (SELECT COUNT(*) FROM users WHERE role = 'teacher') as total_teachers,
        (SELECT COUNT(*) FROM users WHERE role = 'admin') as total_admins,
        (SELECT COUNT(*) FROM courses) as total_courses,
        (SELECT COUNT(*) FROM assignments) as total_quizzes,
        (SELECT COUNT(*) FROM course_enrollments) as total_enrollments,
        (SELECT COUNT(*) FROM assignment_submissions) as total_submissions,
        (SELECT COUNT(*) FROM user_sessions) as total_sessions,
        (SELECT COUNT(*) FROM messages) as total_messages,
        (SELECT COUNT(*) FROM notifications) as total_notifications,
        (SELECT COUNT(*) FROM student_badges) as total_badges
    `);

    console.log('👥 UTILISATEURS');
    console.log(`   Étudiants: ${general[0].total_students}`);
    console.log(`   Enseignants: ${general[0].total_teachers}`);
    console.log(`   Administrateurs: ${general[0].total_admins}`);
    console.log(`   Total: ${general[0].total_students + general[0].total_teachers + general[0].total_admins}\n`);

    console.log('📚 CONTENU');
    console.log(`   Cours: ${general[0].total_courses}`);
    console.log(`   Quiz: ${general[0].total_quizzes}`);
    console.log(`   Inscriptions: ${general[0].total_enrollments}`);
    console.log(`   Soumissions: ${general[0].total_submissions}\n`);

    console.log('📊 ACTIVITÉ');
    console.log(`   Sessions: ${general[0].total_sessions}`);
    console.log(`   Messages: ${general[0].total_messages}`);
    console.log(`   Notifications: ${general[0].total_notifications}`);
    console.log(`   Badges: ${general[0].total_badges}\n`);

    // Nouveaux étudiants ce mois
    const [thisMonth] = await connection.query(`
      SELECT COUNT(*) as count
      FROM users
      WHERE role = 'student'
      AND MONTH(created_at) = MONTH(CURRENT_DATE())
      AND YEAR(created_at) = YEAR(CURRENT_DATE())
    `);

    console.log('📅 CE MOIS-CI');
    console.log(`   Nouveaux étudiants: ${thisMonth[0].count}\n`);

    // Répartition par date ce mois
    const [dailyGrowth] = await connection.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM users
      WHERE role = 'student'
      AND MONTH(created_at) = MONTH(CURRENT_DATE())
      AND YEAR(created_at) = YEAR(CURRENT_DATE())
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

    if (dailyGrowth.length > 0) {
      console.log('📈 INSCRIPTIONS PAR JOUR CE MOIS:');
      dailyGrowth.forEach(row => {
        const date = new Date(row.date);
        const bars = '█'.repeat(Math.ceil(row.count / 2));
        console.log(`   ${date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}: ${bars} ${row.count}`);
      });
      console.log('');
    }

    // Cours par catégorie
    const [categories] = await connection.query(`
      SELECT 
        category,
        COUNT(*) as count
      FROM courses
      GROUP BY category
      ORDER BY count DESC
    `);

    if (categories.length > 0) {
      console.log('📚 COURS PAR CATÉGORIE:');
      categories.forEach(row => {
        console.log(`   ${row.category}: ${row.count}`);
      });
      console.log('');
    }

    // Top 5 cours les plus populaires
    const [topCourses] = await connection.query(`
      SELECT 
        c.title,
        COUNT(ce.id) as enrollments
      FROM courses c
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id
      GROUP BY c.id, c.title
      ORDER BY enrollments DESC
      LIMIT 5
    `);

    if (topCourses.length > 0) {
      console.log('🏆 TOP 5 COURS POPULAIRES:');
      topCourses.forEach((row, index) => {
        console.log(`   ${index + 1}. ${row.title} (${row.enrollments} inscriptions)`);
      });
      console.log('');
    }

    // Activité récente (7 derniers jours)
    const [recentActivity] = await connection.query(`
      SELECT 
        DATE(last_activity) as date,
        COUNT(DISTINCT user_id) as active_users
      FROM user_sessions
      WHERE last_activity >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)
      GROUP BY DATE(last_activity)
      ORDER BY date DESC
    `);

    if (recentActivity.length > 0) {
      console.log('🔄 UTILISATEURS ACTIFS (7 derniers jours):');
      recentActivity.forEach(row => {
        const date = new Date(row.date);
        const bars = '█'.repeat(Math.ceil(row.active_users / 5));
        console.log(`   ${date.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit' })}: ${bars} ${row.active_users}`);
      });
      console.log('');
    }

    // Performance moyenne des quiz
    const [quizPerf] = await connection.query(`
      SELECT 
        AVG(score) as avg_score,
        MIN(score) as min_score,
        MAX(score) as max_score,
        COUNT(*) as total_submissions
      FROM assignment_submissions
      WHERE status = 'graded'
    `);

    if (quizPerf[0].total_submissions > 0) {
      console.log('📝 PERFORMANCE DES QUIZ:');
      console.log(`   Score moyen: ${parseFloat(quizPerf[0].avg_score).toFixed(2)}%`);
      console.log(`   Score min: ${quizPerf[0].min_score}%`);
      console.log(`   Score max: ${quizPerf[0].max_score}%`);
      console.log(`   Total soumissions: ${quizPerf[0].total_submissions}\n`);
    }

    console.log('========================================');
    console.log('✅ Statistiques affichées avec succès!');
    console.log('========================================\n');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

showDatabaseStats();
