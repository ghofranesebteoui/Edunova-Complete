const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const authMiddleware = require('../middlewares/authmiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// Fonction helper pour exécuter une requête en toute sécurité
async function safeQuery(query, defaultValue = []) {
  try {
    const [result] = await pool.query(query);
    return result;
  } catch (error) {
    console.error('Erreur requête SQL:', error.message);
    return defaultValue;
  }
}

// GET /api/admin/statistics - Statistiques générales
router.get('/admin/statistics', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    console.log('📊 Requête statistiques reçue');

    // 1. Total utilisateurs par rôle
    const userStats = await safeQuery(`
      SELECT role, COUNT(*) as count
      FROM users
      GROUP BY role
    `);
    console.log('✅ Utilisateurs:', userStats);

    // 2. Total cours
    const courseStats = await safeQuery(`
      SELECT 
        COUNT(*) as totalCourses,
        COUNT(*) as activeCourses
      FROM courses
    `, [{ totalCourses: 0, activeCourses: 0 }]);
    console.log('✅ Cours:', courseStats);

    // 3. Total quiz (questions)
    const quizStats = await safeQuery(`
      SELECT 
        COUNT(*) as totalQuizzes,
        COUNT(*) as activeQuizzes
      FROM quiz_questions
    `, [{ totalQuizzes: 0, activeQuizzes: 0 }]);
    console.log('✅ Quiz:', quizStats);

    // 4. Utilisateurs actifs (avec sessions valides)
    const activeUsers = await safeQuery(`
      SELECT COUNT(DISTINCT user_id) as activeUsers
      FROM sessions
      WHERE expires_at > NOW()
    `, [{ activeUsers: 0 }]);

    // 5. Taux de complétion
    const completionRate = await safeQuery(`
      SELECT 
        COALESCE(COUNT(CASE WHEN progress = 100 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 0) as completionRate
      FROM course_enrollments
      WHERE progress > 0
    `, [{ completionRate: 0 }]);

    // 6. Score moyen des quiz (basé sur les réponses correctes)
    const averageScore = await safeQuery(`
      SELECT 
        COALESCE(
          (COUNT(CASE WHEN is_correct = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0)),
          0
        ) as averageScore
      FROM quiz_answers
    `, [{ averageScore: 0 }]);

    // 7. Top cours les plus suivis
    const topCourses = await safeQuery(`
      SELECT 
        c.id,
        c.title,
        COUNT(e.id) as enrollments,
        COALESCE(AVG(e.progress), 0) as avgProgress
      FROM courses c
      LEFT JOIN course_enrollments e ON c.id = e.course_id
      GROUP BY c.id, c.title
      ORDER BY enrollments DESC
      LIMIT 10
    `);
    console.log('✅ Top Cours:', topCourses);

    // 8. Évolution des utilisateurs par jour de la semaine (30 derniers jours)
    const userGrowth = await safeQuery(`
      SELECT 
        CASE DAYOFWEEK(created_at)
          WHEN 2 THEN 'Lun'
          WHEN 3 THEN 'Mar'
          WHEN 4 THEN 'Mer'
          WHEN 5 THEN 'Jeu'
          WHEN 6 THEN 'Ven'
          WHEN 7 THEN 'Sam'
          WHEN 1 THEN 'Dim'
        END as dayLabel,
        DAYOFWEEK(created_at) as dayOrder,
        COUNT(*) as count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY DAYOFWEEK(created_at)
      ORDER BY FIELD(DAYOFWEEK(created_at), 2, 3, 4, 5, 6, 7, 1)
    `);
    console.log('✅ Évolution utilisateurs par jour:', userGrowth);

    // 8b. Activité hebdomadaire (inscriptions aux cours par jour)
    const weeklyActivity = await safeQuery(`
      SELECT 
        DAYNAME(enrolled_at) as dayName,
        CASE DAYOFWEEK(enrolled_at)
          WHEN 2 THEN 'Lun'
          WHEN 3 THEN 'Mar'
          WHEN 4 THEN 'Mer'
          WHEN 5 THEN 'Jeu'
          WHEN 6 THEN 'Ven'
          WHEN 7 THEN 'Sam'
          WHEN 1 THEN 'Dim'
        END as dayLabel,
        DAYOFWEEK(enrolled_at) as dayOrder,
        COUNT(*) as count
      FROM course_enrollments
      WHERE enrolled_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY DAYNAME(enrolled_at), DAYOFWEEK(enrolled_at)
      ORDER BY FIELD(dayOrder, 2, 3, 4, 5, 6, 7, 1)
    `);
    console.log('✅ Activité hebdomadaire:', weeklyActivity);

    // 9. Nouveaux utilisateurs
    const newUsersThisMonth = await safeQuery(`
      SELECT COUNT(*) as count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `, [{ count: 0 }]);

    const newUsersLastMonth = await safeQuery(`
      SELECT COUNT(*) as count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 60 DAY)
      AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
    `, [{ count: 0 }]);

    // Calculer les tendances
    const userTrend = newUsersLastMonth[0].count > 0 
      ? ((newUsersThisMonth[0].count - newUsersLastMonth[0].count) / newUsersLastMonth[0].count * 100)
      : 0;

    // Formater les données
    const totalUsers = userStats.reduce((sum, stat) => sum + parseInt(stat.count), 0);
    const totalStudents = userStats.find(s => s.role === 'etudiant' || s.role === 'étudiant')?.count || 0;
    const totalTeachers = userStats.find(s => s.role === 'enseignant')?.count || 0;
    const totalAdmins = userStats.find(s => s.role === 'admin')?.count || 0;

    const response = {
      overview: {
        totalUsers,
        totalStudents: parseInt(totalStudents),
        totalTeachers: parseInt(totalTeachers),
        totalAdmins: parseInt(totalAdmins),
        totalCourses: parseInt(courseStats[0].totalCourses),
        activeCourses: parseInt(courseStats[0].activeCourses),
        totalQuizzes: parseInt(quizStats[0].totalQuizzes),
        activeQuizzes: parseInt(quizStats[0].activeQuizzes),
        activeUsers: parseInt(activeUsers[0].activeUsers),
        completionRate: parseFloat(completionRate[0].completionRate).toFixed(1),
        averageScore: parseFloat(averageScore[0].averageScore).toFixed(1),
      },
      trends: {
        userTrend: parseFloat(userTrend).toFixed(1),
        newUsersThisMonth: parseInt(newUsersThisMonth[0].count),
      },
      userGrowth,
      weeklyActivity,
      quizActivity: [],
      topCourses,
      userDistribution: {
        students: parseInt(totalStudents),
        teachers: parseInt(totalTeachers),
        admins: parseInt(totalAdmins),
      },
    };

    console.log('📤 Réponse envoyée:', JSON.stringify(response, null, 2));
    res.json(response);

  } catch (error) {
    console.error('❌ Erreur récupération statistiques:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message 
    });
  }
});

// GET /api/admin/statistics/detailed - Statistiques détaillées
router.get('/admin/statistics/detailed', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const metrics = await safeQuery(`
      SELECT 
        'Nouveaux utilisateurs' as metric,
        COUNT(*) as value,
        '+12%' as evolution,
        'Excellent' as status
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      
      UNION ALL
      
      SELECT 
        'Cours créés' as metric,
        COUNT(*) as value,
        '+8%' as evolution,
        'Bon' as status
      FROM courses
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      
      UNION ALL
      
      SELECT 
        'Quiz complétés' as metric,
        COALESCE(COUNT(*), 0) as value,
        '+15%' as evolution,
        'Excellent' as status
      FROM quiz_answers
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    res.json({ metrics });

  } catch (error) {
    console.error('❌ Erreur récupération statistiques détaillées:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des statistiques détaillées',
      error: error.message 
    });
  }
});

module.exports = router;
