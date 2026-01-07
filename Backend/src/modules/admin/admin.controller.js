const { pool } = require("../../config/db");

// Récupérer les statistiques globales pour le dashboard admin
const getAdminStats = async (req, res) => {
  try {
    console.log("📊 Récupération des statistiques admin...");

    // Statistiques des utilisateurs
    const [userStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN role = 'etudiant' THEN 1 ELSE 0 END) as total_students,
        SUM(CASE WHEN role = 'enseignant' THEN 1 ELSE 0 END) as total_teachers,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as total_admins,
        SUM(CASE WHEN is_verified = 0 THEN 1 ELSE 0 END) as pending_registrations,
        SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active_users,
        SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as new_users_today,
        SUM(CASE WHEN MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) THEN 1 ELSE 0 END) as new_users_this_month,
        SUM(CASE WHEN MONTH(created_at) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(created_at) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) THEN 1 ELSE 0 END) as new_users_last_month
      FROM users
    `);

    // Statistiques des cours
    const [courseStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_courses,
        SUM(CASE WHEN DATE(createdAt) = CURDATE() THEN 1 ELSE 0 END) as new_courses_today,
        SUM(CASE WHEN MONTH(createdAt) = MONTH(CURDATE()) AND YEAR(createdAt) = YEAR(CURDATE()) THEN 1 ELSE 0 END) as new_courses_this_month
      FROM courses
    `);

    // Statistiques des inscriptions aux cours
    const [enrollmentStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_enrollments,
        COUNT(DISTINCT student_id) as students_with_courses,
        COUNT(DISTINCT course_id) as courses_with_students
      FROM course_enrollments
    `);

    // Activité récente (connexions)
    const [activityStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_logins_today,
        COUNT(DISTINCT id) as unique_users_today
      FROM users 
      WHERE DATE(last_login) = CURDATE()
    `);

    // Top 5 cours les plus suivis
    const [topCourses] = await pool.query(`
      SELECT 
        c.id,
        c.title,
        COUNT(DISTINCT ce.student_id) as enrollment_count,
        CONCAT(u.first_name, ' ', u.last_name) as instructor_name
      FROM courses c
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id AND ce.status = 'active'
      LEFT JOIN users u ON c.teacherId = u.id
      GROUP BY c.id, c.title, u.first_name, u.last_name
      ORDER BY enrollment_count DESC
      LIMIT 5
    `);

    // Top 5 enseignants avec le plus d'étudiants
    const [topTeachers] = await pool.query(`
      SELECT 
        u.first_name,
        u.last_name,
        COUNT(DISTINCT ce.student_id) as student_count
      FROM users u
      LEFT JOIN courses c ON u.id = c.teacherId
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id
      WHERE u.role = 'enseignant'
      GROUP BY u.id, u.first_name, u.last_name
      ORDER BY student_count DESC
      LIMIT 5
    `);

    // Cours les plus populaires
    const [popularCourses] = await pool.query(`
      SELECT 
        c.title,
        COUNT(ce.student_id) as enrollment_count
      FROM courses c
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id
      GROUP BY c.id, c.title
      ORDER BY enrollment_count DESC
      LIMIT 3
    `);

    // Calculer le taux de croissance
    const currentMonth = userStats[0].new_users_this_month || 0;
    const lastMonth = userStats[0].new_users_last_month || 1; // Éviter division par 0
    const growthRate =
      lastMonth > 0
        ? Math.round(((currentMonth - lastMonth) / lastMonth) * 100)
        : 0;

    const stats = {
      // Utilisateurs
      totalUsers: userStats[0].total_users || 0,
      totalStudents: userStats[0].total_students || 0,
      totalTeachers: userStats[0].total_teachers || 0,
      totalAdmins: userStats[0].total_admins || 0,
      pendingRegistrations: userStats[0].pending_registrations || 0,
      activeUsers: userStats[0].active_users || 0,
      newUsersToday: userStats[0].new_users_today || 0,
      newUsersThisMonth: userStats[0].new_users_this_month || 0,
      newUsersLastMonth: userStats[0].new_users_last_month || 0,

      // Cours
      totalCourses: courseStats[0].total_courses || 0,
      newCoursesToday: courseStats[0].new_courses_today || 0,
      newCoursesThisMonth: courseStats[0].new_courses_this_month || 0,

      // Inscriptions
      totalEnrollments: enrollmentStats[0].total_enrollments || 0,
      studentsWithCourses: enrollmentStats[0].students_with_courses || 0,
      coursesWithStudents: enrollmentStats[0].courses_with_students || 0,

      // Activité
      totalLoginsToday: activityStats[0].total_logins_today || 0,
      uniqueUsersToday: activityStats[0].unique_users_today || 0,

      // Calculs dérivés
      averageCoursesPerStudent:
        enrollmentStats[0].students_with_courses > 0
          ? Math.round(
              (enrollmentStats[0].total_enrollments /
                enrollmentStats[0].students_with_courses) *
                10
            ) / 10
          : 0,
      averageStudentsPerCourse:
        enrollmentStats[0].courses_with_students > 0
          ? Math.round(
              (enrollmentStats[0].total_enrollments /
                enrollmentStats[0].courses_with_students) *
                10
            ) / 10
          : 0,

      // Données pour la sidebar
      growthRate: growthRate,
      topTeachers: topTeachers.map((teacher) => ({
        name:
          `${teacher.first_name || ""} ${teacher.last_name || ""}`.trim() ||
          "Enseignant",
        studentCount: teacher.student_count || 0,
      })),
      topCourses: topCourses.map((course) => ({
        id: course.id,
        title: course.title,
        enrollmentCount: course.enrollment_count || 0,
        instructorName: course.instructor_name || "Enseignant non assigné",
      })),
      popularCourses: popularCourses.map((course) => ({
        title: course.title,
        enrollmentCount: course.enrollment_count || 0,
      })),
      mostPopularCourse:
        popularCourses.length > 0 ? popularCourses[0].title : "Aucun cours",
    };

    console.log("✅ Statistiques récupérées:", stats);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("❌ Erreur récupération statistiques admin:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des statistiques",
    });
  }
};

// Récupérer les inscriptions en attente
const getPendingRegistrations = async (req, res) => {
  try {
    console.log("📋 Récupération des inscriptions en attente...");

    const [pendingUsers] = await pool.query(`
      SELECT 
        id,
        email,
        first_name,
        last_name,
        role,
        created_at
      FROM users 
      WHERE is_verified = 0 
      ORDER BY created_at DESC 
      LIMIT 20
    `);

    const formattedUsers = pendingUsers.map((user) => ({
      id: user.id,
      name:
        `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
        "Utilisateur",
      email: user.email,
      role:
        user.role === "etudiant"
          ? "Étudiant"
          : user.role === "enseignant"
          ? "Enseignant"
          : "Admin",
      date: formatTimeAgo(user.created_at),
    }));

    res.json({
      success: true,
      data: formattedUsers,
    });
  } catch (error) {
    console.error("❌ Erreur récupération inscriptions en attente:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des inscriptions en attente",
    });
  }
};

// Récupérer l'activité récente du système
const getRecentActivity = async (req, res) => {
  try {
    console.log("📈 Récupération de l'activité récente...");

    // Activités récentes (nouveaux utilisateurs, cours, connexions)
    const activities = [];

    // Nouveaux utilisateurs
    const [newUsers] = await pool.query(`
      SELECT first_name, last_name, role, created_at
      FROM users 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      ORDER BY created_at DESC 
      LIMIT 5
    `);

    newUsers.forEach((user) => {
      activities.push({
        action: "Nouvel utilisateur inscrit",
        details:
          `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
          "Utilisateur",
        time: formatTimeAgo(user.created_at),
        type: "success",
        timestamp: user.created_at, // Ajouter timestamp pour le tri
      });
    });

    // Nouveaux cours
    const [newCourses] = await pool.query(`
      SELECT c.title, u.first_name, u.last_name, c.createdAt
      FROM courses c
      JOIN users u ON c.teacherId = u.id
      WHERE c.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      ORDER BY c.createdAt DESC 
      LIMIT 5
    `);

    newCourses.forEach((course) => {
      activities.push({
        action: "Nouveau cours créé",
        details: `${course.title} - ${course.first_name || ""} ${
          course.last_name || ""
        }`.trim(),
        time: formatTimeAgo(course.createdAt),
        type: "info",
        timestamp: course.createdAt, // Ajouter timestamp pour le tri
      });
    });

    // Trier par timestamp (plus récent en premier)
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Supprimer le timestamp avant d'envoyer la réponse
    const cleanActivities = activities.map(
      ({ timestamp, ...activity }) => activity
    );

    res.json({
      success: true,
      data: cleanActivities.slice(0, 10), // Limiter à 10 activités
    });
  } catch (error) {
    console.error("❌ Erreur récupération activité récente:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération de l'activité récente",
    });
  }
};

// Approuver un utilisateur
const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`✅ Approbation de l'utilisateur ${userId}...`);

    await pool.query(
      `
      UPDATE users 
      SET is_verified = 1, is_active = 1 
      WHERE id = ?
    `,
      [userId]
    );

    res.json({
      success: true,
      message: "Utilisateur approuvé avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur approbation utilisateur:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de l'approbation de l'utilisateur",
    });
  }
};

// Rejeter un utilisateur
const rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`❌ Rejet de l'utilisateur ${userId}...`);

    await pool.query(
      `
      DELETE FROM users 
      WHERE id = ? AND is_verified = 0
    `,
      [userId]
    );

    res.json({
      success: true,
      message: "Utilisateur rejeté et supprimé avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur rejet utilisateur:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors du rejet de l'utilisateur",
    });
  }
};

// Fonction utilitaire pour formater le temps
function formatTimeAgo(date) {
  const now = new Date();
  const diffMs = now - new Date(date);
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `Il y a ${diffMins} min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  if (diffDays === 1) return "Hier";
  return `Il y a ${diffDays} jours`;
}

// ==================== GESTION DES UTILISATEURS ====================

// Récupérer tous les utilisateurs avec pagination et filtres
const getAllUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      role = "",
      search = "",
      sortBy = "created_at",
      sortOrder = "DESC",
    } = req.query;

    console.log("📋 Récupération de tous les utilisateurs...");
    console.log("🔍 Paramètres:", {
      page,
      limit,
      role,
      search,
      sortBy,
      sortOrder,
    });

    // Construction de la requête avec filtres
    let whereConditions = [];
    let queryParams = [];

    // Filtre par rôle
    if (role && role !== "all") {
      whereConditions.push("u.role = ?");
      queryParams.push(role);
    }

    // Filtre de recherche
    if (search) {
      whereConditions.push(
        "(u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)"
      );
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Validation du tri
    const validSortColumns = [
      "created_at",
      "first_name",
      "last_name",
      "email",
      "role",
      "last_login",
    ];
    const validSortOrders = ["ASC", "DESC"];
    const finalSortBy = validSortColumns.includes(sortBy)
      ? sortBy
      : "created_at";
    const finalSortOrder = validSortOrders.includes(sortOrder.toUpperCase())
      ? sortOrder.toUpperCase()
      : "DESC";

    // Compter le total
    const [countResult] = await pool.query(
      `
      SELECT COUNT(*) as total 
      FROM users u
      LEFT JOIN profile p ON u.email = p.email COLLATE utf8mb4_general_ci
      ${whereClause}
    `,
      queryParams
    );

    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;

    // Récupérer les utilisateurs avec leurs images de profil
    const [users] = await pool.query(
      `
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.role,
        u.is_active,
        u.is_verified,
        u.created_at,
        u.updated_at,
        u.last_login,
        p.profile_image
      FROM users u
      LEFT JOIN profile p ON u.email = p.email COLLATE utf8mb4_general_ci
      ${whereClause}
      ORDER BY u.${finalSortBy} ${finalSortOrder}
      LIMIT ? OFFSET ?
    `,
      [...queryParams, parseInt(limit), parseInt(offset)]
    );

    // Formater les données
    const formattedUsers = users.map((user) => ({
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: `${user.first_name || ""} ${user.last_name || ""}`.trim(),
      email: user.email,
      role: user.role,
      isActive: !!user.is_active,
      isVerified: !!user.is_verified,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      lastLogin: user.last_login,
      profileImage: user.profile_image || null,
      verificationStatus: user.is_verified ? "Vérifié" : "En attente",
    }));

    res.json({
      success: true,
      data: {
        users: formattedUsers,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalUsers: total,
          limit: parseInt(limit),
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
        filters: {
          role,
          search,
          sortBy: finalSortBy,
          sortOrder: finalSortOrder,
        },
      },
    });
  } catch (error) {
    console.error("❌ Erreur récupération utilisateurs:", error);
    console.error("❌ Stack trace:", error.stack);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des utilisateurs",
      details: error.message,
    });
  }
};

// Récupérer un utilisateur par ID
const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`👤 Récupération utilisateur ID: ${userId}`);

    const [users] = await pool.query(
      `
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.role,
        u.is_active,
        u.is_verified,
        u.created_at,
        u.updated_at,
        u.last_login,
        p.profile_image
      FROM users u
      LEFT JOIN profile p ON u.email = p.email COLLATE utf8mb4_general_ci
      WHERE u.id = ?
    `,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Utilisateur non trouvé",
      });
    }

    const user = users[0];
    const formattedUser = {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: `${user.first_name || ""} ${user.last_name || ""}`.trim(),
      email: user.email,
      role: user.role,
      isActive: !!user.is_active,
      isVerified: !!user.is_verified,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      lastLogin: user.last_login,
      profileImage: user.profile_image || null,
    };

    res.json({
      success: true,
      data: formattedUser,
    });
  } catch (error) {
    console.error("❌ Erreur récupération utilisateur:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération de l'utilisateur",
    });
  }
};

// Mettre à jour un utilisateur
const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { firstName, lastName, email, role, isActive, isVerified, password } =
      req.body;

    console.log(`✏️ Mise à jour utilisateur ID: ${userId}`);

    // Vérifier que l'utilisateur existe
    const [existingUsers] = await pool.query(
      "SELECT id, email, role FROM users WHERE id = ?",
      [userId]
    );
    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Utilisateur non trouvé",
      });
    }

    const existingUser = existingUsers[0];

    // Vérifier si c'est l'admin principal (ID 1 ou admin@edunova.tn)
    const isMainAdmin =
      existingUser.id === 1 || existingUser.email === "admin@edunova.tn";

    // Empêcher la modification du rôle de l'admin principal
    if (isMainAdmin && role && role !== existingUser.role) {
      return res.status(403).json({
        success: false,
        error: "Le rôle de l'administrateur principal ne peut pas être modifié",
      });
    }

    // Vérifier l'unicité de l'email si modifié
    if (email) {
      const [emailCheck] = await pool.query(
        "SELECT id FROM users WHERE email = ? AND id != ?",
        [email, userId]
      );
      if (emailCheck.length > 0) {
        return res.status(400).json({
          success: false,
          error: "Cet email est déjà utilisé par un autre utilisateur",
        });
      }
    }

    // Construire la requête de mise à jour
    const updateFields = [];
    const updateValues = [];

    if (firstName !== undefined) {
      updateFields.push("first_name = ?");
      updateValues.push(firstName);
    }
    if (lastName !== undefined) {
      updateFields.push("last_name = ?");
      updateValues.push(lastName);
    }
    if (email !== undefined) {
      updateFields.push("email = ?");
      updateValues.push(email);
    }
    if (role !== undefined && !isMainAdmin) {
      updateFields.push("role = ?");
      updateValues.push(role);
    }
    if (isActive !== undefined) {
      updateFields.push("is_active = ?");
      updateValues.push(isActive ? 1 : 0);
    }
    if (isVerified !== undefined) {
      updateFields.push("is_verified = ?");
      updateValues.push(isVerified ? 1 : 0);
    }

    // Gérer le mot de passe si fourni
    if (password !== undefined && password !== "") {
      const bcrypt = require("bcrypt");
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      updateFields.push("password = ?");
      updateValues.push(hashedPassword);
    }

    updateFields.push("updated_at = NOW()");
    updateValues.push(userId);

    await pool.query(
      `
      UPDATE users 
      SET ${updateFields.join(", ")}
      WHERE id = ?
    `,
      updateValues
    );

    res.json({
      success: true,
      message: "Utilisateur mis à jour avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur mise à jour utilisateur:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la mise à jour de l'utilisateur",
    });
  }
};

// Supprimer un utilisateur
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`🗑️ Suppression utilisateur ID: ${userId}`);

    // Vérifier que l'utilisateur existe
    const [existingUsers] = await pool.query(
      "SELECT id, role FROM users WHERE id = ?",
      [userId]
    );
    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Utilisateur non trouvé",
      });
    }

    // Empêcher la suppression du dernier admin
    if (existingUsers[0].role === "admin") {
      const [adminCount] = await pool.query(
        'SELECT COUNT(*) as count FROM users WHERE role = "admin"'
      );
      if (adminCount[0].count <= 1) {
        return res.status(400).json({
          success: false,
          error: "Impossible de supprimer le dernier administrateur",
        });
      }
    }

    // Supprimer l'utilisateur (les contraintes de clé étrangère géreront les relations)
    await pool.query("DELETE FROM users WHERE id = ?", [userId]);

    res.json({
      success: true,
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur suppression utilisateur:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la suppression de l'utilisateur",
    });
  }
};

// Activer/Désactiver un utilisateur
const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`🔄 Changement statut utilisateur ID: ${userId}`);

    // Récupérer le statut actuel
    const [users] = await pool.query(
      "SELECT is_active FROM users WHERE id = ?",
      [userId]
    );
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Utilisateur non trouvé",
      });
    }

    const newStatus = !users[0].is_active;

    await pool.query(
      "UPDATE users SET is_active = ?, updated_at = NOW() WHERE id = ?",
      [newStatus ? 1 : 0, userId]
    );

    res.json({
      success: true,
      message: `Utilisateur ${newStatus ? "activé" : "désactivé"} avec succès`,
      data: { isActive: newStatus },
    });
  } catch (error) {
    console.error("❌ Erreur changement statut utilisateur:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors du changement de statut",
    });
  }
};

// ==================== GESTION DES COURS ====================

// Récupérer tous les cours avec filtres et pagination
const getAllCourses = async (req, res) => {
  try {
    console.log("📚 Récupération de tous les cours...");

    const {
      page = 1,
      limit = 12,
      search = "",
      category = "all",
      sortBy = "createdAt",
      sortOrder = "DESC",
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Construction de la requête avec filtres
    let whereClause = "WHERE 1=1";
    let queryParams = [];

    if (search) {
      whereClause +=
        ' AND (c.title LIKE ? OR c.description LIKE ? OR CONCAT(u.first_name, " ", u.last_name) LIKE ?)';
      queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Note: category n'existe pas dans la table courses actuelle, on ignore ce filtre pour l'instant
    // if (category && category !== 'all') {
    //   whereClause += ' AND c.category = ?';
    //   queryParams.push(category);
    // }

    // Validation du tri
    const validSortFields = ["title", "createdAt"];
    const validSortOrders = ["ASC", "DESC"];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
    const sortDirection = validSortOrders.includes(sortOrder.toUpperCase())
      ? sortOrder.toUpperCase()
      : "DESC";

    // Requête principale avec informations sur l'instructeur et nombre d'inscriptions
    const coursesQuery = `
      SELECT 
        c.id,
        c.title,
        c.description,
        c.createdAt,
        c.updatedAt,
        c.teacherId as instructor_id,
        CONCAT(u.first_name, ' ', u.last_name) as instructor_name,
        u.email as instructor_email,
        COUNT(DISTINCT ce.student_id) as enrollmentCount
      FROM courses c
      LEFT JOIN users u ON c.teacherId = u.id
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id AND ce.status = 'active'
      ${whereClause}
      GROUP BY c.id, c.title, c.description, c.createdAt, c.updatedAt, c.teacherId, u.first_name, u.last_name, u.email
      ORDER BY c.${sortField} ${sortDirection}
      LIMIT ? OFFSET ?
    `;

    queryParams.push(parseInt(limit), offset);

    const [courses] = await pool.query(coursesQuery, queryParams);

    // Requête pour le nombre total de cours (pour la pagination)
    const countQuery = `
      SELECT COUNT(DISTINCT c.id) as total
      FROM courses c
      LEFT JOIN users u ON c.teacherId = u.id
      ${whereClause}
    `;

    const [countResult] = await pool.query(
      countQuery,
      queryParams.slice(0, -2)
    ); // Enlever limit et offset
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / parseInt(limit));

    // Formater les cours
    const formattedCourses = courses.map((course) => ({
      id: course.id,
      title: course.title,
      description: course.description,
      category: null, // Pas de catégorie dans la table actuelle
      duration: null, // Pas de durée dans la table actuelle
      image: null, // Pas d'image dans la table actuelle
      created_at: course.createdAt,
      updated_at: course.updatedAt,
      instructor_id: course.instructor_id,
      instructor_name: course.instructor_name,
      instructor_email: course.instructor_email,
      enrollmentCount: parseInt(course.enrollmentCount) || 0,
      rating: null, // Pas de système de notation pour l'instant
    }));

    console.log(
      `✅ ${formattedCourses.length} cours récupérés (page ${page}/${totalPages})`
    );

    res.json({
      success: true,
      data: {
        courses: formattedCourses,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalCourses: total,
          limit: parseInt(limit),
          hasNext: parseInt(page) < totalPages,
          hasPrev: parseInt(page) > 1,
        },
      },
    });
  } catch (error) {
    console.error("❌ Erreur récupération cours:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des cours",
    });
  }
};

// Récupérer les catégories de cours disponibles
const getCourseCategories = async (req, res) => {
  try {
    console.log("📂 Récupération des catégories de cours...");

    // Comme la table courses n'a pas de colonne category pour l'instant,
    // on retourne une liste vide ou des catégories par défaut
    const categoryList = []; // Vide pour l'instant

    console.log(`✅ ${categoryList.length} catégories trouvées`);

    res.json({
      success: true,
      data: categoryList,
    });
  } catch (error) {
    console.error("❌ Erreur récupération catégories:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des catégories",
    });
  }
};

// Récupérer un cours par ID
const getCourseById = async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log(`📖 Récupération du cours ID: ${courseId}`);

    const [courses] = await pool.query(
      `
      SELECT 
        c.id,
        c.title,
        c.description,
        c.createdAt,
        c.updatedAt,
        c.teacherId as instructor_id,
        CONCAT(u.first_name, ' ', u.last_name) as instructor_name,
        u.email as instructor_email,
        COUNT(DISTINCT ce.student_id) as enrollmentCount
      FROM courses c
      LEFT JOIN users u ON c.teacherId = u.id
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id AND ce.status = 'active'
      WHERE c.id = ?
      GROUP BY c.id, c.title, c.description, c.createdAt, c.updatedAt, c.teacherId, u.first_name, u.last_name, u.email
    `,
      [courseId]
    );

    if (courses.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Cours non trouvé",
      });
    }

    const course = courses[0];
    const formattedCourse = {
      id: course.id,
      title: course.title,
      description: course.description,
      category: null, // Pas de catégorie dans la table actuelle
      duration: null, // Pas de durée dans la table actuelle
      image: null, // Pas d'image dans la table actuelle
      created_at: course.createdAt,
      updated_at: course.updatedAt,
      instructor_id: course.instructor_id,
      instructor_name: course.instructor_name,
      instructor_email: course.instructor_email,
      enrollmentCount: parseInt(course.enrollmentCount) || 0,
      rating: null, // Pas de système de notation pour l'instant
    };

    console.log(`✅ Cours "${course.title}" récupéré`);

    res.json({
      success: true,
      data: formattedCourse,
    });
  } catch (error) {
    console.error("❌ Erreur récupération cours:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération du cours",
    });
  }
};

// ==================== GESTION DES QUIZ ====================

// Récupérer tous les quiz avec filtres et pagination
const getAllQuizzes = async (req, res) => {
  try {
    console.log("❓ Récupération de tous les quiz...");

    const {
      page = 1,
      limit = 12,
      search = "",
      status = "all",
      sortBy = "created_at",
      sortOrder = "DESC",
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Construction de la requête avec filtres
    let whereClause = 'WHERE a.type = "quiz"';
    let queryParams = [];

    if (search) {
      whereClause +=
        ' AND (a.title LIKE ? OR a.description LIKE ? OR CONCAT(u.first_name, " ", u.last_name) LIKE ? OR c.title LIKE ?)';
      queryParams.push(
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`
      );
    }

    if (status && status !== "all") {
      if (status === "active") {
        whereClause += ' AND a.status = "published"';
      } else if (status === "inactive") {
        whereClause += ' AND a.status != "published"';
      }
    }

    // Validation du tri
    const validSortFields = ["title", "created_at", "due_date"];
    const validSortOrders = ["ASC", "DESC"];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at";
    const sortDirection = validSortOrders.includes(sortOrder.toUpperCase())
      ? sortOrder.toUpperCase()
      : "DESC";

    // Requête principale avec informations sur l'instructeur et statistiques
    const quizzesQuery = `
      SELECT 
        a.id,
        a.title,
        a.description,
        a.due_date,
        a.total_points,
        a.status,
        a.created_at,
        a.updated_at,
        c.id as course_id,
        c.title as course_title,
        CONCAT(u.first_name, ' ', u.last_name) as instructor_name,
        u.id as instructor_id,
        u.email as instructor_email,
        COUNT(DISTINCT qq.id) as questions_count,
        COUNT(DISTINCT asub.id) as attempts_count,
        ROUND(AVG(CASE WHEN asub.score IS NOT NULL THEN asub.score END), 1) as average_score,
        MAX(asub.submitted_at) as last_attempt
      FROM assignments a
      LEFT JOIN courses c ON a.course_id = c.id
      LEFT JOIN users u ON c.teacherId = u.id
      LEFT JOIN quiz_questions qq ON a.id = qq.assignment_id
      LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.status = 'graded'
      ${whereClause}
      GROUP BY a.id, a.title, a.description, a.due_date, a.total_points, a.status, a.created_at, a.updated_at, 
               c.id, c.title, u.first_name, u.last_name, u.id, u.email
      ORDER BY a.${sortField} ${sortDirection}
      LIMIT ? OFFSET ?
    `;

    queryParams.push(parseInt(limit), offset);

    const [quizzes] = await pool.query(quizzesQuery, queryParams);

    // Requête pour le nombre total de quiz (pour la pagination)
    const countQuery = `
      SELECT COUNT(DISTINCT a.id) as total
      FROM assignments a
      LEFT JOIN courses c ON a.course_id = c.id
      LEFT JOIN users u ON c.teacherId = u.id
      ${whereClause}
    `;

    const [countResult] = await pool.query(
      countQuery,
      queryParams.slice(0, -2)
    ); // Enlever limit et offset
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / parseInt(limit));

    // Formater les quiz
    const formattedQuizzes = quizzes.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      course_id: quiz.course_id,
      course_title: quiz.course_title,
      instructor_id: quiz.instructor_id,
      instructor_name: quiz.instructor_name,
      instructor_email: quiz.instructor_email,
      questions_count: parseInt(quiz.questions_count) || 0,
      attempts_count: parseInt(quiz.attempts_count) || 0,
      average_score: parseFloat(quiz.average_score) || 0,
      total_points: quiz.total_points,
      due_date: quiz.due_date,
      status: quiz.status,
      is_active: quiz.status === "published",
      created_at: quiz.created_at,
      updated_at: quiz.updated_at,
      last_attempt: quiz.last_attempt,
      // Calculer la durée estimée basée sur le nombre de questions (2 minutes par question)
      duration: (parseInt(quiz.questions_count) || 0) * 2,
    }));

    console.log(
      `✅ ${formattedQuizzes.length} quiz récupérés (page ${page}/${totalPages})`
    );

    res.json({
      success: true,
      data: {
        quizzes: formattedQuizzes,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalQuizzes: total,
          limit: parseInt(limit),
          hasNext: parseInt(page) < totalPages,
          hasPrev: parseInt(page) > 1,
        },
      },
    });
  } catch (error) {
    console.error("❌ Erreur récupération quiz:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des quiz",
    });
  }
};

// Récupérer un quiz par ID avec ses questions et statistiques
const getQuizById = async (req, res) => {
  try {
    const { quizId } = req.params;
    console.log(`❓ Récupération du quiz ID: ${quizId}`);

    // Récupérer les informations du quiz
    const [quizzes] = await pool.query(
      `
      SELECT 
        a.id,
        a.title,
        a.description,
        a.due_date,
        a.total_points,
        a.status,
        a.created_at,
        a.updated_at,
        c.id as course_id,
        c.title as course_title,
        CONCAT(u.first_name, ' ', u.last_name) as instructor_name,
        u.id as instructor_id,
        u.email as instructor_email
      FROM assignments a
      LEFT JOIN courses c ON a.course_id = c.id
      LEFT JOIN users u ON c.teacherId = u.id
      WHERE a.id = ? AND a.type = 'quiz'
    `,
      [quizId]
    );

    if (quizzes.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Quiz non trouvé",
      });
    }

    const quiz = quizzes[0];

    // Récupérer les questions du quiz
    const [questions] = await pool.query(
      `
      SELECT 
        id,
        question_text,
        question_type,
        options,
        correct_answer,
        points,
        order_index
      FROM quiz_questions
      WHERE assignment_id = ?
      ORDER BY order_index
    `,
      [quizId]
    );

    // Récupérer les statistiques des soumissions
    const [stats] = await pool.query(
      `
      SELECT 
        COUNT(*) as total_attempts,
        COUNT(DISTINCT student_id) as unique_students,
        ROUND(AVG(score), 1) as average_score,
        MAX(score) as highest_score,
        MIN(score) as lowest_score,
        MAX(submitted_at) as last_submission
      FROM assignment_submissions
      WHERE assignment_id = ? AND status = 'graded'
    `,
      [quizId]
    );

    // Récupérer les dernières soumissions
    const [recentSubmissions] = await pool.query(
      `
      SELECT 
        asub.id,
        asub.score,
        asub.submitted_at,
        CONCAT(u.first_name, ' ', u.last_name) as student_name,
        u.email as student_email
      FROM assignment_submissions asub
      JOIN users u ON asub.student_id = u.id
      WHERE asub.assignment_id = ? AND asub.status = 'graded'
      ORDER BY asub.submitted_at DESC
      LIMIT 10
    `,
      [quizId]
    );

    const formattedQuiz = {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      course_id: quiz.course_id,
      course_title: quiz.course_title,
      instructor_id: quiz.instructor_id,
      instructor_name: quiz.instructor_name,
      instructor_email: quiz.instructor_email,
      total_points: quiz.total_points,
      due_date: quiz.due_date,
      status: quiz.status,
      is_active: quiz.status === "published",
      created_at: quiz.created_at,
      updated_at: quiz.updated_at,
      questions: questions.map((q) => ({
        id: q.id,
        question_text: q.question_text,
        question_type: q.question_type,
        options: q.options ? JSON.parse(q.options) : null,
        correct_answer: q.correct_answer,
        points: q.points,
        order_index: q.order_index,
      })),
      statistics: {
        total_attempts: parseInt(stats[0].total_attempts) || 0,
        unique_students: parseInt(stats[0].unique_students) || 0,
        average_score: parseFloat(stats[0].average_score) || 0,
        highest_score: parseFloat(stats[0].highest_score) || 0,
        lowest_score: parseFloat(stats[0].lowest_score) || 0,
        last_submission: stats[0].last_submission,
      },
      recent_submissions: recentSubmissions.map((sub) => ({
        id: sub.id,
        score: sub.score,
        submitted_at: sub.submitted_at,
        student_name: sub.student_name,
        student_email: sub.student_email,
      })),
    };

    console.log(
      `✅ Quiz "${quiz.title}" récupéré avec ${questions.length} questions`
    );

    res.json({
      success: true,
      data: formattedQuiz,
    });
  } catch (error) {
    console.error("❌ Erreur récupération quiz:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération du quiz",
    });
  }
};

// Récupérer les statistiques globales des quiz
const getQuizStats = async (req, res) => {
  try {
    console.log("📊 Récupération des statistiques des quiz...");

    // Statistiques générales
    const [generalStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_quizzes,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as active_quizzes,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_quizzes,
        SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as quizzes_created_today,
        SUM(CASE WHEN MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) THEN 1 ELSE 0 END) as quizzes_created_this_month
      FROM assignments
      WHERE type = 'quiz'
    `);

    // Statistiques des soumissions
    const [submissionStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_submissions,
        COUNT(DISTINCT student_id) as unique_students,
        ROUND(AVG(score), 1) as overall_average_score,
        COUNT(CASE WHEN DATE(submitted_at) = CURDATE() THEN 1 END) as submissions_today
      FROM assignment_submissions asub
      JOIN assignments a ON asub.assignment_id = a.id
      WHERE a.type = 'quiz' AND asub.status = 'graded'
    `);

    // Quiz les plus populaires (plus de tentatives)
    const [popularQuizzes] = await pool.query(`
      SELECT 
        a.id,
        a.title,
        c.title as course_title,
        COUNT(asub.id) as attempts_count,
        ROUND(AVG(asub.score), 1) as average_score
      FROM assignments a
      LEFT JOIN courses c ON a.course_id = c.id
      LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.status = 'graded'
      WHERE a.type = 'quiz'
      GROUP BY a.id, a.title, c.title
      ORDER BY attempts_count DESC
      LIMIT 5
    `);

    // Quiz avec les meilleurs scores moyens
    const [topScoringQuizzes] = await pool.query(`
      SELECT 
        a.id,
        a.title,
        c.title as course_title,
        COUNT(asub.id) as attempts_count,
        ROUND(AVG(asub.score), 1) as average_score
      FROM assignments a
      LEFT JOIN courses c ON a.course_id = c.id
      LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.status = 'graded'
      WHERE a.type = 'quiz'
      GROUP BY a.id, a.title, c.title
      HAVING attempts_count >= 3
      ORDER BY average_score DESC
      LIMIT 5
    `);

    const stats = {
      general: {
        total_quizzes: generalStats[0].total_quizzes || 0,
        active_quizzes: generalStats[0].active_quizzes || 0,
        draft_quizzes: generalStats[0].draft_quizzes || 0,
        quizzes_created_today: generalStats[0].quizzes_created_today || 0,
        quizzes_created_this_month:
          generalStats[0].quizzes_created_this_month || 0,
      },
      submissions: {
        total_submissions: submissionStats[0].total_submissions || 0,
        unique_students: submissionStats[0].unique_students || 0,
        overall_average_score: submissionStats[0].overall_average_score || 0,
        submissions_today: submissionStats[0].submissions_today || 0,
      },
      popular_quizzes: popularQuizzes.map((quiz) => ({
        id: quiz.id,
        title: quiz.title,
        course_title: quiz.course_title,
        attempts_count: quiz.attempts_count || 0,
        average_score: quiz.average_score || 0,
      })),
      top_scoring_quizzes: topScoringQuizzes.map((quiz) => ({
        id: quiz.id,
        title: quiz.title,
        course_title: quiz.course_title,
        attempts_count: quiz.attempts_count || 0,
        average_score: quiz.average_score || 0,
      })),
    };

    console.log("✅ Statistiques des quiz récupérées");

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("❌ Erreur récupération statistiques quiz:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des statistiques des quiz",
    });
  }
};

// ==================== GESTION DE LA MESSAGERIE ====================

// Récupérer toutes les conversations pour l'admin
const getAllConversations = async (req, res) => {
  try {
    console.log("💬 Récupération des conversations admin...");
    const adminId = req.user.id; // ID de l'admin connecté

    const { search = "", unread_only = false } = req.query;

    // Construction de la requête avec filtres
    let whereClause = `WHERE (c.teacher_id = ${adminId} OR c.student_id = ${adminId})`;
    let queryParams = [];

    if (search) {
      whereClause +=
        ' AND (CONCAT(u.first_name, " ", u.last_name) LIKE ? OR u.email LIKE ?)';
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    if (unread_only === "true") {
      whereClause += " AND unread_count > 0";
    }

    // Requête pour récupérer les conversations avec les informations utilisateur
    const conversationsQuery = `
      SELECT 
        c.id,
        c.teacher_id,
        c.student_id,
        c.course_id,
        c.last_message_at,
        c.created_at,
        CASE 
          WHEN c.teacher_id != ${adminId} THEN c.teacher_id 
          ELSE c.student_id 
        END as user_id,
        CASE 
          WHEN c.teacher_id != ${adminId} THEN CONCAT(t.first_name, ' ', t.last_name)
          ELSE CONCAT(s.first_name, ' ', s.last_name)
        END as user_name,
        CASE 
          WHEN c.teacher_id != ${adminId} THEN t.first_name
          ELSE s.first_name
        END as user_first_name,
        CASE 
          WHEN c.teacher_id != ${adminId} THEN t.last_name
          ELSE s.last_name
        END as user_last_name,
        CASE 
          WHEN c.teacher_id != ${adminId} THEN t.email
          ELSE s.email
        END as user_email,
        CASE 
          WHEN c.teacher_id != ${adminId} THEN t.role
          ELSE s.role
        END as user_role,
        CASE 
          WHEN c.teacher_id != ${adminId} THEN tp.profile_image
          ELSE sp.profile_image
        END as user_profile_image,
        (SELECT message FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND receiver_id = ${adminId} AND is_read = 0) as unread_count
      FROM conversations c
      LEFT JOIN users t ON c.teacher_id = t.id
      LEFT JOIN users s ON c.student_id = s.id
      LEFT JOIN profile tp ON t.email = tp.email COLLATE utf8mb4_general_ci
      LEFT JOIN profile sp ON s.email = sp.email COLLATE utf8mb4_general_ci
      LEFT JOIN users u ON (CASE WHEN c.teacher_id != ${adminId} THEN c.teacher_id ELSE c.student_id END) = u.id
      ${whereClause}
      ORDER BY c.last_message_at DESC
    `;

    const [conversations] = await pool.query(conversationsQuery, queryParams);

    // Statistiques
    const [statsResult] = await pool.query(`
      SELECT 
        COUNT(DISTINCT c.id) as total_conversations,
        SUM(CASE WHEN unread_count > 0 THEN unread_count ELSE 0 END) as unread_messages,
        COUNT(CASE WHEN DATE(m.created_at) = CURDATE() THEN 1 END) as today_messages,
        COUNT(DISTINCT CASE WHEN DATE(u.last_login) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) THEN u.id END) as active_users
      FROM conversations c
      LEFT JOIN (
        SELECT conversation_id, COUNT(*) as unread_count
        FROM messages 
        WHERE receiver_id = ${adminId} AND is_read = 0 
        GROUP BY conversation_id
      ) unread ON c.id = unread.conversation_id
      LEFT JOIN messages m ON c.id = m.conversation_id
      LEFT JOIN users u ON (CASE WHEN c.teacher_id != ${adminId} THEN c.teacher_id ELSE c.student_id END) = u.id
      WHERE (c.teacher_id = ${adminId} OR c.student_id = ${adminId})
    `);

    const stats = {
      totalConversations: parseInt(statsResult[0].total_conversations) || 0,
      unreadMessages: parseInt(statsResult[0].unread_messages) || 0,
      todayMessages: parseInt(statsResult[0].today_messages) || 0,
      activeUsers: parseInt(statsResult[0].active_users) || 0,
    };

    console.log(
      `✅ ${conversations.length} conversations récupérées pour admin ID: ${adminId}`
    );

    res.json({
      success: true,
      data: {
        conversations: conversations.map((conv) => ({
          id: conv.id,
          user_id: conv.user_id,
          user_name: conv.user_name,
          user_first_name: conv.user_first_name,
          user_last_name: conv.user_last_name,
          user_email: conv.user_email,
          user_role: conv.user_role,
          user_profile_image: conv.user_profile_image,
          last_message: conv.last_message,
          last_message_at: conv.last_message_at,
          unread_count: parseInt(conv.unread_count) || 0,
          created_at: conv.created_at,
        })),
        stats,
      },
    });
  } catch (error) {
    console.error("❌ Erreur récupération conversations admin:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des conversations",
    });
  }
};

// Récupérer tous les utilisateurs pour créer une conversation
const getAllUsersForMessaging = async (req, res) => {
  try {
    console.log("👥 Récupération des utilisateurs pour messagerie...");

    const { search = "", limit = 50 } = req.query;

    let whereClause = "WHERE u.id != 1 AND u.is_active = 1"; // Exclure l'admin et utilisateurs inactifs
    let queryParams = [];

    if (search) {
      whereClause +=
        ' AND (CONCAT(u.first_name, " ", u.last_name) LIKE ? OR u.email LIKE ?)';
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    queryParams.push(parseInt(limit));

    const [users] = await pool.query(
      `
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        CONCAT(u.first_name, ' ', u.last_name) as full_name,
        u.email,
        u.role,
        p.profile_image
      FROM users u
      LEFT JOIN profile p ON u.email = p.email COLLATE utf8mb4_general_ci
      ${whereClause}
      ORDER BY u.first_name, u.last_name
      LIMIT ?
    `,
      queryParams
    );

    console.log(`✅ ${users.length} utilisateurs récupérés`);

    res.json({
      success: true,
      data: {
        users: users.map((user) => ({
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          fullName: user.full_name,
          email: user.email,
          role: user.role,
          profileImage: user.profile_image,
        })),
      },
    });
  } catch (error) {
    console.error("❌ Erreur récupération utilisateurs:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des utilisateurs",
    });
  }
};

// Récupérer les messages d'une conversation
const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    console.log(
      `📨 Récupération des messages pour conversation: ${conversationId}`
    );

    const [messages] = await pool.query(
      `
      SELECT 
        m.id,
        m.conversation_id,
        m.sender_id,
        m.receiver_id,
        m.message,
        m.is_read,
        m.created_at,
        CONCAT(u.first_name, ' ', u.last_name) as sender_name
      FROM messages m
      LEFT JOIN users u ON m.sender_id = u.id
      WHERE m.conversation_id = ?
      ORDER BY m.created_at ASC
    `,
      [conversationId]
    );

    console.log(`✅ ${messages.length} messages récupérés`);

    res.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error("❌ Erreur récupération messages:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des messages",
    });
  }
};

// Envoyer un message en tant qu'admin
const sendAdminMessage = async (req, res) => {
  try {
    const { conversation_id, receiver_id, message } = req.body;
    const senderId = req.user.id; // ID de l'admin

    console.log(
      `📤 Envoi message admin: conversation ${conversation_id}, vers ${receiver_id}`
    );

    // Insérer le message
    const [result] = await pool.query(
      `
      INSERT INTO messages (conversation_id, sender_id, receiver_id, message, is_read, created_at)
      VALUES (?, ?, ?, ?, 0, NOW())
    `,
      [conversation_id, senderId, receiver_id, message]
    );

    // Mettre à jour la conversation
    await pool.query(
      `
      UPDATE conversations 
      SET last_message_at = NOW()
      WHERE id = ?
    `,
      [conversation_id]
    );

    // Récupérer le message créé
    const [newMessage] = await pool.query(
      `
      SELECT 
        m.id,
        m.conversation_id,
        m.sender_id,
        m.receiver_id,
        m.message,
        m.is_read,
        m.created_at,
        CONCAT(u.first_name, ' ', u.last_name) as sender_name
      FROM messages m
      LEFT JOIN users u ON m.sender_id = u.id
      WHERE m.id = ?
    `,
      [result.insertId]
    );

    console.log("✅ Message envoyé avec succès");

    res.json({
      success: true,
      data: newMessage[0],
    });
  } catch (error) {
    console.error("❌ Erreur envoi message admin:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de l'envoi du message",
    });
  }
};

// Créer une nouvelle conversation en tant qu'admin
const createAdminConversation = async (req, res) => {
  try {
    const { user_id, message } = req.body;
    const adminId = req.user.id;

    console.log(`💬 Création conversation admin avec utilisateur: ${user_id}`);

    // Vérifier si une conversation existe déjà
    const [existingConv] = await pool.query(
      `
      SELECT id FROM conversations 
      WHERE (teacher_id = ? AND student_id = ?) OR (teacher_id = ? AND student_id = ?)
    `,
      [adminId, user_id, user_id, adminId]
    );

    let conversationId;

    if (existingConv.length > 0) {
      conversationId = existingConv[0].id;
      console.log("✅ Conversation existante trouvée");
    } else {
      // Créer une nouvelle conversation
      const [convResult] = await pool.query(
        `
        INSERT INTO conversations (teacher_id, student_id, course_id, last_message_at)
        VALUES (?, ?, NULL, NOW())
      `,
        [adminId, user_id]
      );

      conversationId = convResult.insertId;
      console.log("✅ Nouvelle conversation créée");
    }

    // Envoyer le message initial
    const [messageResult] = await pool.query(
      `
      INSERT INTO messages (conversation_id, sender_id, receiver_id, message, is_read, created_at)
      VALUES (?, ?, ?, ?, 0, NOW())
    `,
      [conversationId, adminId, user_id, message]
    );

    // Récupérer les informations de la conversation créée
    const [conversation] = await pool.query(
      `
      SELECT 
        c.id,
        c.teacher_id,
        c.student_id,
        CASE 
          WHEN c.teacher_id != ? THEN c.teacher_id 
          ELSE c.student_id 
        END as user_id,
        CASE 
          WHEN c.teacher_id != ? THEN CONCAT(t.first_name, ' ', t.last_name)
          ELSE CONCAT(s.first_name, ' ', s.last_name)
        END as user_name,
        CASE 
          WHEN c.teacher_id != ? THEN t.first_name
          ELSE s.first_name
        END as user_first_name,
        CASE 
          WHEN c.teacher_id != ? THEN t.last_name
          ELSE s.last_name
        END as user_last_name,
        CASE 
          WHEN c.teacher_id != ? THEN t.email
          ELSE s.email
        END as user_email,
        CASE 
          WHEN c.teacher_id != ? THEN t.role
          ELSE s.role
        END as user_role
      FROM conversations c
      LEFT JOIN users t ON c.teacher_id = t.id
      LEFT JOIN users s ON c.student_id = s.id
      WHERE c.id = ?
    `,
      [adminId, adminId, adminId, adminId, adminId, adminId, conversationId]
    );

    console.log("✅ Conversation créée avec succès");

    res.json({
      success: true,
      data: conversation[0],
    });
  } catch (error) {
    console.error("❌ Erreur création conversation admin:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la création de la conversation",
    });
  }
};

// Marquer une conversation comme lue
const markConversationAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const adminId = req.user.id;

    console.log(`👁️ Marquage conversation ${conversationId} comme lue`);

    await pool.query(
      `
      UPDATE messages 
      SET is_read = 1 
      WHERE conversation_id = ? AND receiver_id = ?
    `,
      [conversationId, adminId]
    );

    console.log("✅ Conversation marquée comme lue");

    res.json({
      success: true,
      message: "Conversation marquée comme lue",
    });
  } catch (error) {
    console.error("❌ Erreur marquage lecture:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors du marquage comme lu",
    });
  }
};

// Créer un nouveau cours
const createCourse = async (req, res) => {
  try {
    const { title, description, teacherId, is_active } = req.body;
    console.log("📚 Création d'un nouveau cours...");
    console.log("📝 Données:", { title, description, teacherId, is_active });

    // Validation
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        error: "Le titre du cours est obligatoire",
      });
    }

    if (!teacherId) {
      return res.status(400).json({
        success: false,
        error: "L'enseignant est obligatoire",
      });
    }

    // Vérifier que l'enseignant existe
    const [teachers] = await pool.query(
      'SELECT id, role FROM users WHERE id = ? AND role = "enseignant"',
      [teacherId]
    );
    if (teachers.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Enseignant non trouvé ou invalide",
      });
    }

    // Créer le cours (sans is_active car la colonne n'existe peut-être pas)
    const [result] = await pool.query(
      `INSERT INTO courses (title, description, teacherId, createdAt, updatedAt) 
       VALUES (?, ?, ?, NOW(), NOW())`,
      [title.trim(), description || "", teacherId]
    );

    console.log(`✅ Cours créé avec ID: ${result.insertId}`);

    res.status(201).json({
      success: true,
      message: "Cours créé avec succès",
      data: {
        id: result.insertId,
        title: title.trim(),
        description: description || "",
        teacherId,
        is_active: is_active !== false,
      },
    });
  } catch (error) {
    console.error("❌ Erreur création cours:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la création du cours",
    });
  }
};

// Mettre à jour un cours
const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, description, teacherId, is_active } = req.body;
    console.log(`✏️ Mise à jour du cours ID: ${courseId}`);
    console.log("📝 Données:", { title, description, teacherId, is_active });

    // Vérifier que le cours existe
    const [existingCourses] = await pool.query(
      "SELECT id FROM courses WHERE id = ?",
      [courseId]
    );
    if (existingCourses.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Cours non trouvé",
      });
    }

    // Validation
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        error: "Le titre du cours est obligatoire",
      });
    }

    if (teacherId) {
      // Vérifier que l'enseignant existe
      const [teachers] = await pool.query(
        'SELECT id, role FROM users WHERE id = ? AND role = "enseignant"',
        [teacherId]
      );
      if (teachers.length === 0) {
        return res.status(400).json({
          success: false,
          error: "Enseignant non trouvé ou invalide",
        });
      }
    }

    // Construire la requête de mise à jour (sans is_active car la colonne n'existe peut-être pas)
    const updateFields = ["title = ?", "description = ?", "updatedAt = NOW()"];
    const updateValues = [title.trim(), description || ""];

    if (teacherId) {
      updateFields.push("teacherId = ?");
      updateValues.push(teacherId);
    }

    updateValues.push(courseId);

    await pool.query(
      `UPDATE courses SET ${updateFields.join(", ")} WHERE id = ?`,
      updateValues
    );

    console.log(`✅ Cours ${courseId} mis à jour`);

    res.json({
      success: true,
      message: "Cours mis à jour avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur mise à jour cours:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la mise à jour du cours",
    });
  }
};

// Supprimer un cours
const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log(`🗑️ Suppression du cours ID: ${courseId}`);

    // Vérifier que le cours existe
    const [existingCourses] = await pool.query(
      "SELECT id, title FROM courses WHERE id = ?",
      [courseId]
    );
    if (existingCourses.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Cours non trouvé",
      });
    }

    const courseTitle = existingCourses[0].title;

    // Supprimer les inscriptions liées
    await pool.query("DELETE FROM course_enrollments WHERE course_id = ?", [
      courseId,
    ]);

    // Supprimer les contenus liés
    await pool.query("DELETE FROM course_contents WHERE course_id = ?", [
      courseId,
    ]);

    // Supprimer le cours
    await pool.query("DELETE FROM courses WHERE id = ?", [courseId]);

    console.log(`✅ Cours "${courseTitle}" supprimé`);

    res.json({
      success: true,
      message: `Cours "${courseTitle}" supprimé avec succès`,
    });
  } catch (error) {
    console.error("❌ Erreur suppression cours:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la suppression du cours",
    });
  }
};

// Fonction helper pour déterminer le type de contenu
function getContentType(mimetype) {
  if (mimetype.startsWith("image/")) return "image";
  if (mimetype.startsWith("video/")) return "video";
  if (mimetype.startsWith("audio/")) return "audio";
  if (mimetype === "application/pdf") return "pdf";
  if (
    mimetype.includes("word") ||
    mimetype.includes("document") ||
    mimetype.includes("presentation") ||
    mimetype.includes("spreadsheet")
  )
    return "document";
  return "file";
}

// Uploader un fichier pour un cours (admin)
const uploadCourseContent = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, type } = req.body;

    console.log(`📁 Upload fichier pour cours ID: ${courseId}`);

    // Vérifier que le cours existe
    const [courses] = await pool.query(
      "SELECT id, title FROM courses WHERE id = ?",
      [courseId]
    );
    if (courses.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Cours non trouvé",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "Aucun fichier fourni",
      });
    }

    const file = req.file;
    const contentType = type || getContentType(file.mimetype);

    const [result] = await pool.query(
      `INSERT INTO course_contents (course_id, content_type, title, file_path, file_name, mime_type) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        courseId,
        contentType,
        title || file.originalname,
        file.filename,
        file.originalname,
        file.mimetype,
      ]
    );

    console.log(`✅ Fichier uploadé avec ID: ${result.insertId}`);

    res.status(201).json({
      success: true,
      message: "Fichier uploadé avec succès",
      data: {
        id: result.insertId,
        title: title || file.originalname,
        type: contentType,
        filename: file.originalname,
      },
    });
  } catch (error) {
    console.error("❌ Erreur upload fichier:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de l'upload du fichier",
    });
  }
};

// Supprimer un quiz
const deleteQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    console.log(`🗑️ Suppression du quiz ID: ${quizId}`);

    // Vérifier que le quiz existe
    const [existingQuizzes] = await pool.query(
      'SELECT id, title FROM assignments WHERE id = ? AND type = "quiz"',
      [quizId]
    );
    if (existingQuizzes.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Quiz non trouvé",
      });
    }

    const quizTitle = existingQuizzes[0].title;

    // Supprimer les réponses des étudiants
    await pool.query(
      "DELETE FROM quiz_answers WHERE question_id IN (SELECT id FROM quiz_questions WHERE assignment_id = ?)",
      [quizId]
    );

    // Supprimer les questions du quiz
    await pool.query("DELETE FROM quiz_questions WHERE assignment_id = ?", [
      quizId,
    ]);

    // Supprimer les soumissions
    await pool.query(
      "DELETE FROM assignment_submissions WHERE assignment_id = ?",
      [quizId]
    );

    // Supprimer le quiz
    await pool.query("DELETE FROM assignments WHERE id = ?", [quizId]);

    console.log(`✅ Quiz "${quizTitle}" supprimé`);

    res.json({
      success: true,
      message: `Quiz "${quizTitle}" supprimé avec succès`,
    });
  } catch (error) {
    console.error("❌ Erreur suppression quiz:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la suppression du quiz",
    });
  }
};

// Activer/Désactiver un quiz
const toggleQuizStatus = async (req, res) => {
  try {
    const { quizId } = req.params;
    console.log(`🔄 Changement statut quiz ID: ${quizId}`);

    // Récupérer le statut actuel
    const [quizzes] = await pool.query(
      'SELECT status FROM assignments WHERE id = ? AND type = "quiz"',
      [quizId]
    );
    if (quizzes.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Quiz non trouvé",
      });
    }

    const currentStatus = quizzes[0].status;
    const newStatus = currentStatus === "published" ? "draft" : "published";

    await pool.query(
      "UPDATE assignments SET status = ?, updated_at = NOW() WHERE id = ?",
      [newStatus, quizId]
    );

    console.log(
      `✅ Quiz ${quizId} statut changé: ${currentStatus} -> ${newStatus}`
    );

    res.json({
      success: true,
      message: `Quiz ${
        newStatus === "published" ? "activé" : "désactivé"
      } avec succès`,
      data: { status: newStatus, is_active: newStatus === "published" },
    });
  } catch (error) {
    console.error("❌ Erreur changement statut quiz:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors du changement de statut",
    });
  }
};

// Créer un quiz (admin)
const createQuiz = async (req, res) => {
  try {
    const { course_id, title, description, due_date, duration, questions } =
      req.body;
    console.log("❓ Création d'un nouveau quiz...");

    // Validation
    if (!course_id || !title) {
      return res.status(400).json({
        success: false,
        error: "Le cours et le titre sont obligatoires",
      });
    }

    if (!questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Au moins une question est requise",
      });
    }

    // Calculer les points totaux
    const totalPoints = questions.reduce(
      (sum, q) => sum + (parseInt(q.points) || 1),
      0
    );

    // Créer le quiz
    const [result] = await pool.query(
      `INSERT INTO assignments (course_id, title, description, type, due_date, total_points, status, created_at, updated_at) 
       VALUES (?, ?, ?, 'quiz', ?, ?, 'published', NOW(), NOW())`,
      [course_id, title, description || "", due_date || null, totalPoints]
    );

    const quizId = result.insertId;

    // Créer les questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      await pool.query(
        `INSERT INTO quiz_questions (assignment_id, question_text, question_type, options, correct_answer, points, order_index) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          quizId,
          q.question_text,
          q.question_type || "multiple_choice",
          q.options ? JSON.stringify(q.options) : null,
          q.correct_answer,
          q.points || 1,
          i + 1,
        ]
      );
    }

    console.log(`✅ Quiz créé avec ID: ${quizId}`);

    res.status(201).json({
      success: true,
      message: "Quiz créé avec succès",
      data: { id: quizId, title },
    });
  } catch (error) {
    console.error("❌ Erreur création quiz:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la création du quiz",
    });
  }
};

// Mettre à jour un quiz (admin)
const updateQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { course_id, title, description, due_date, duration, questions } =
      req.body;
    console.log(`✏️ Mise à jour du quiz ID: ${quizId}`);

    // Vérifier que le quiz existe
    const [existingQuizzes] = await pool.query(
      'SELECT id FROM assignments WHERE id = ? AND type = "quiz"',
      [quizId]
    );
    if (existingQuizzes.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Quiz non trouvé",
      });
    }

    // Calculer les points totaux
    const totalPoints = questions
      ? questions.reduce((sum, q) => sum + (parseInt(q.points) || 1), 0)
      : 0;

    // Mettre à jour le quiz
    await pool.query(
      `UPDATE assignments SET title = ?, description = ?, due_date = ?, total_points = ?, updated_at = NOW() WHERE id = ?`,
      [title, description || "", due_date || null, totalPoints, quizId]
    );

    // Si des questions sont fournies, les mettre à jour
    if (questions && questions.length > 0) {
      // Supprimer les anciennes questions
      await pool.query(
        "DELETE FROM quiz_answers WHERE question_id IN (SELECT id FROM quiz_questions WHERE assignment_id = ?)",
        [quizId]
      );
      await pool.query("DELETE FROM quiz_questions WHERE assignment_id = ?", [
        quizId,
      ]);

      // Créer les nouvelles questions
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        await pool.query(
          `INSERT INTO quiz_questions (assignment_id, question_text, question_type, options, correct_answer, points, order_index) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            quizId,
            q.question_text,
            q.question_type || "multiple_choice",
            q.options ? JSON.stringify(q.options) : null,
            q.correct_answer,
            q.points || 1,
            i + 1,
          ]
        );
      }
    }

    console.log(`✅ Quiz ${quizId} mis à jour`);

    res.json({
      success: true,
      message: "Quiz mis à jour avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur mise à jour quiz:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la mise à jour du quiz",
    });
  }
};

module.exports = {
  getAdminStats,
  getPendingRegistrations,
  getRecentActivity,
  approveUser,
  rejectUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus,
  getAllCourses,
  getCourseCategories,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  uploadCourseContent,
  getAllQuizzes,
  getQuizById,
  getQuizStats,
  deleteQuiz,
  toggleQuizStatus,
  createQuiz,
  updateQuiz,
  getAllConversations,
  getAllUsersForMessaging,
  getConversationMessages,
  sendAdminMessage,
  createAdminConversation,
  markConversationAsRead,
};
