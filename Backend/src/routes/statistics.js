const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const authMiddleware = require('../middlewares/authmiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// GET /api/admin/statistics - Statistiques générales
router.get('/admin/statistics', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { timeRange = 'month' } = req.query;

    // Calculer les dates selon le timeRange
    let dateFilter = '';
    const now = new Date();
    
    if (timeRange === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      dateFilter = `AND created_at >= '${weekAgo.toISOString().split('T')[0]}'`;
    } else if (timeRange === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateFilter = `AND created_at >= '${monthAgo.toISOString().split('T')[0]}'`;
    } else if (timeRange === 'year') {
      const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      dateFilter = `AND created_at >= '${yearAgo.toISOString().split('T')[0]}'`;
    }

    // 1. Total utilisateurs par rôle
    const [userStats] = await pool.query(`
      SELECT 
        role,
        COUNT(*) as count
      FROM users
      GROUP BY role
    `);

    // 2. Total cours
    const [courseStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalCourses,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as activeCourses
      FROM courses
    `);

    // 3. Total quiz
    const [quizStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalQuizzes,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as activeQuizzes
      FROM quizzes
    `);

    // 4. Utilisateurs actifs (connectés dans les 7 derniers jours)
    const [activeUsers] = await pool.query(`
      SELECT COUNT(DISTINCT user_id) as activeUsers
      FROM user_sessions
      WHERE last_activity >= DATE_SUB(NOW(), INTERVAL 7 DAY)
    `);

    // 5. Taux de complétion des cours
    const [completionRate] = await pool.query(`
      SELECT 
        COUNT(CASE WHEN progress = 100 THEN 1 END) * 100.0 / COUNT(*) as completionRate
      FROM enrollments
      WHERE progress > 0
    `);

    // 6. Score moyen des quiz
    const [averageScore] = await pool.query(`
      SELECT AVG(score) as averageScore
      FROM quiz_attempts
      WHERE score IS NOT NULL
    `);

    // 7. Évolution mensuelle des utilisateurs
    const [userGrowth] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        role,
        COUNT(*) as count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m'), role
      ORDER BY month ASC
    `);

    // 8. Activité hebdomadaire
    const [weeklyActivity] = await pool.query(`
      SELECT 
        DAYNAME(last_activity) as day,
        COUNT(DISTINCT user_id) as connections
      FROM user_sessions
      WHERE last_activity >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DAYNAME(last_activity), DAYOFWEEK(last_activity)
      ORDER BY DAYOFWEEK(last_activity)
    `);

    // 9. Quiz complétés par jour
    const [quizActivity] = await pool.query(`
      SELECT 
        DAYNAME(completed_at) as day,
        COUNT(*) as completed
      FROM quiz_attempts
      WHERE completed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      AND status = 'completed'
      GROUP BY DAYNAME(completed_at), DAYOFWEEK(completed_at)
      ORDER BY DAYOFWEEK(completed_at)
    `);

    // 10. Cours par catégorie
    const [coursesByCategory] = await pool.query(`
      SELECT 
        category,
        COUNT(*) as count
      FROM courses
      GROUP BY category
      ORDER BY count DESC
    `);

    // 11. Nouveaux utilisateurs (tendance)
    const [newUsersThisMonth] = await pool.query(`
      SELECT COUNT(*) as count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    const [newUsersLastMonth] = await pool.query(`
      SELECT COUNT(*) as count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 60 DAY)
      AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    // Calculer les tendances
    const userTrend = newUsersLastMonth[0].count > 0 
      ? ((newUsersThisMonth[0].count - newUsersLastMonth[0].count) / newUsersLastMonth[0].count * 100).toFixed(1)
      : 0;

    // Formater les données pour le frontend
    const totalUsers = userStats.reduce((sum, stat) => sum + stat.count, 0);
    const totalStudents = userStats.find(s => s.role === 'etudiant' || s.role === 'étudiant')?.count || 0;
    const totalTeachers = userStats.find(s => s.role === 'enseignant')?.count || 0;
    const totalAdmins = userStats.find(s => s.role === 'admin')?.count || 0;

    res.json({
      overview: {
        totalUsers,
        totalStudents,
        totalTeachers,
        totalAdmins,
        totalCourses: courseStats[0].totalCourses,
        activeCourses: courseStats[0].activeCourses,
        totalQuizzes: quizStats[0].totalQuizzes,
        activeQuizzes: quizStats[0].activeQuizzes,
        activeUsers: activeUsers[0].activeUsers || 0,
        completionRate: parseFloat(completionRate[0]?.completionRate || 0).toFixed(1),
        averageScore: parseFloat(averageScore[0]?.averageScore || 0).toFixed(1),
      },
      trends: {
        userTrend: parseFloat(userTrend),
        newUsersThisMonth: newUsersThisMonth[0].count,
      },
      userGrowth,
      weeklyActivity,
      quizActivity,
      coursesByCategory,
      userDistribution: {
        students: totalStudents,
        teachers: totalTeachers,
        admins: totalAdmins,
      },
    });

  } catch (error) {
    console.error('Erreur récupération statistiques:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message 
    });
  }
});

// GET /api/admin/statistics/detailed - Statistiques détaillées
router.get('/admin/statistics/detailed', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const metrics = [];

    // 1. Nouveaux utilisateurs (30 derniers jours vs 30 jours précédents)
    const [newUsersResult] = await pool.query(`
      SELECT 
        COUNT(*) as current_count,
        (SELECT COUNT(*) FROM users 
         WHERE created_at >= DATE_SUB(NOW(), INTERVAL 60 DAY) 
         AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)) as previous_count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);
    
    const newUsersCurrent = newUsersResult[0].current_count;
    const newUsersPrevious = newUsersResult[0].previous_count || 1;
    const newUsersEvolution = ((newUsersCurrent - newUsersPrevious) / newUsersPrevious * 100).toFixed(1);
    
    metrics.push({
      metric: 'Nouveaux utilisateurs (30j)',
      value: newUsersCurrent,
      evolution: `${newUsersEvolution >= 0 ? '+' : ''}${newUsersEvolution}%`,
      status: newUsersEvolution >= 10 ? 'Excellent' : newUsersEvolution >= 0 ? 'Bon' : 'Moyen'
    });

    // 2. Cours créés (30 derniers jours vs 30 jours précédents)
    const [coursesResult] = await pool.query(`
      SELECT 
        COUNT(*) as current_count,
        (SELECT COUNT(*) FROM courses 
         WHERE created_at >= DATE_SUB(NOW(), INTERVAL 60 DAY) 
         AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)) as previous_count
      FROM courses
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);
    
    const coursesCurrent = coursesResult[0].current_count;
    const coursesPrevious = coursesResult[0].previous_count || 1;
    const coursesEvolution = ((coursesCurrent - coursesPrevious) / coursesPrevious * 100).toFixed(1);
    
    metrics.push({
      metric: 'Cours créés (30j)',
      value: coursesCurrent,
      evolution: `${coursesEvolution >= 0 ? '+' : ''}${coursesEvolution}%`,
      status: coursesEvolution >= 5 ? 'Excellent' : coursesEvolution >= 0 ? 'Bon' : 'Moyen'
    });

    // 3. Quiz complétés (30 derniers jours vs 30 jours précédents)
    const [quizResult] = await pool.query(`
      SELECT 
        COUNT(*) as current_count,
        (SELECT COUNT(*) FROM quiz_attempts 
         WHERE completed_at >= DATE_SUB(NOW(), INTERVAL 60 DAY) 
         AND completed_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
         AND status = 'completed') as previous_count
      FROM quiz_attempts
      WHERE completed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      AND status = 'completed'
    `);
    
    const quizCurrent = quizResult[0].current_count;
    const quizPrevious = quizResult[0].previous_count || 1;
    const quizEvolution = ((quizCurrent - quizPrevious) / quizPrevious * 100).toFixed(1);
    
    metrics.push({
      metric: 'Quiz complétés (30j)',
      value: quizCurrent,
      evolution: `${quizEvolution >= 0 ? '+' : ''}${quizEvolution}%`,
      status: quizEvolution >= 10 ? 'Excellent' : quizEvolution >= 0 ? 'Bon' : 'Moyen'
    });

    // 4. Taux de réussite moyen aux quiz
    const [avgScoreResult] = await pool.query(`
      SELECT 
        ROUND(AVG(score), 1) as avg_score,
        COUNT(*) as total_attempts
      FROM quiz_attempts
      WHERE status = 'completed'
      AND completed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);
    
    const avgScore = avgScoreResult[0].avg_score || 0;
    
    metrics.push({
      metric: 'Score moyen aux quiz',
      value: `${avgScore}%`,
      evolution: `${avgScoreResult[0].total_attempts} tentatives`,
      status: avgScore >= 75 ? 'Excellent' : avgScore >= 60 ? 'Bon' : avgScore >= 50 ? 'Moyen' : 'Faible'
    });

    // 5. Inscriptions aux cours (30 derniers jours)
    const [enrollmentsResult] = await pool.query(`
      SELECT 
        COUNT(*) as current_count,
        (SELECT COUNT(*) FROM enrollments 
         WHERE enrolled_at >= DATE_SUB(NOW(), INTERVAL 60 DAY) 
         AND enrolled_at < DATE_SUB(NOW(), INTERVAL 30 DAY)) as previous_count
      FROM enrollments
      WHERE enrolled_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);
    
    const enrollmentsCurrent = enrollmentsResult[0].current_count;
    const enrollmentsPrevious = enrollmentsResult[0].previous_count || 1;
    const enrollmentsEvolution = ((enrollmentsCurrent - enrollmentsPrevious) / enrollmentsPrevious * 100).toFixed(1);
    
    metrics.push({
      metric: 'Inscriptions aux cours (30j)',
      value: enrollmentsCurrent,
      evolution: `${enrollmentsEvolution >= 0 ? '+' : ''}${enrollmentsEvolution}%`,
      status: enrollmentsEvolution >= 10 ? 'Excellent' : enrollmentsEvolution >= 0 ? 'Bon' : 'Moyen'
    });

    // 6. Utilisateurs actifs (7 derniers jours)
    const [activeUsersResult] = await pool.query(`
      SELECT COUNT(DISTINCT user_id) as active_count
      FROM (
        SELECT user_id FROM enrollments WHERE enrolled_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        UNION
        SELECT user_id FROM quiz_attempts WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      ) as active_users
    `);
    
    const activeUsers = activeUsersResult[0].active_count;
    const [totalUsersResult] = await pool.query(`SELECT COUNT(*) as total FROM users`);
    const totalUsers = totalUsersResult[0].total;
    const activePercentage = ((activeUsers / totalUsers) * 100).toFixed(1);
    
    metrics.push({
      metric: 'Utilisateurs actifs (7j)',
      value: activeUsers,
      evolution: `${activePercentage}% du total`,
      status: activePercentage >= 30 ? 'Excellent' : activePercentage >= 15 ? 'Bon' : 'Moyen'
    });

    // 7. Taux de complétion des cours
    const [completionResult] = await pool.query(`
      SELECT 
        COUNT(CASE WHEN progress = 100 THEN 1 END) as completed,
        COUNT(*) as total
      FROM enrollments
      WHERE enrolled_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);
    
    const completionRate = completionResult[0].total > 0 
      ? ((completionResult[0].completed / completionResult[0].total) * 100).toFixed(1)
      : 0;
    
    metrics.push({
      metric: 'Taux de complétion',
      value: `${completionRate}%`,
      evolution: `${completionResult[0].completed}/${completionResult[0].total} cours`,
      status: completionRate >= 70 ? 'Excellent' : completionRate >= 50 ? 'Bon' : completionRate >= 30 ? 'Moyen' : 'Faible'
    });

    // 8. Cours les plus populaires
    const [popularCourseResult] = await pool.query(`
      SELECT c.title, COUNT(e.id) as enrollment_count
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id
      WHERE e.enrolled_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY c.id, c.title
      ORDER BY enrollment_count DESC
      LIMIT 1
    `);
    
    if (popularCourseResult.length > 0) {
      metrics.push({
        metric: 'Cours le plus populaire',
        value: popularCourseResult[0].title.substring(0, 30) + (popularCourseResult[0].title.length > 30 ? '...' : ''),
        evolution: `${popularCourseResult[0].enrollment_count} inscriptions`,
        status: 'Excellent'
      });
    }

    res.json({ metrics });

  } catch (error) {
    console.error('Erreur récupération statistiques détaillées:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des statistiques détaillées',
      error: error.message 
    });
  }
});

module.exports = router;
