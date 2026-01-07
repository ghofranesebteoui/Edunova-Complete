const { pool } = require("../../config/db");
const {
  createNotification,
  notifyQuizResult,
  notifyNewStudentQuestion,
} = require("../notifications/notifications.service");

// Récupérer les cours auxquels l'étudiant est inscrit
exports.getStudentCourses = async (req, res) => {
  try {
    const [courses] = await pool.query(
      `SELECT 
        c.id, c.title, c.description, c.createdAt,
        u.first_name, u.last_name,
        ce.enrolled_at, ce.progress, ce.status, ce.last_accessed,
        (SELECT COUNT(*) FROM course_contents WHERE course_id = c.id) as total_modules,
        (SELECT COUNT(*) FROM student_progress sp 
         WHERE sp.student_id = ? AND sp.course_id = c.id AND sp.completed = TRUE) as completed_modules
       FROM course_enrollments ce
       JOIN courses c ON ce.course_id = c.id
       JOIN users u ON c.teacherId = u.id
       WHERE ce.student_id = ? AND ce.status IN ('active', 'completed')
       ORDER BY ce.last_accessed DESC, ce.enrolled_at DESC`,
      [req.user.id, req.user.id]
    );

    // Calculer la progression pour chaque cours et mettre à jour si nécessaire
    const coursesWithProgress = [];
    for (const course of courses) {
      const calculatedProgress =
        course.total_modules > 0
          ? Math.round((course.completed_modules / course.total_modules) * 100)
          : 0;

      // Mettre à jour la progression dans la base si elle a changé
      if (course.progress !== calculatedProgress) {
        await pool.query(
          `UPDATE course_enrollments SET progress = ? WHERE student_id = ? AND course_id = ?`,
          [calculatedProgress, req.user.id, course.id]
        );
      }

      coursesWithProgress.push({
        ...course,
        progress: calculatedProgress, // Toujours utiliser la progression calculée
        instructor: `${course.first_name} ${course.last_name}`,
      });
    }

    res.json(coursesWithProgress);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer les détails d'un cours pour un étudiant
exports.getStudentCourseById = async (req, res) => {
  try {
    // Vérifier que l'étudiant est inscrit au cours
    const [enrollment] = await pool.query(
      `SELECT ce.id, ce.progress, ce.status, ce.enrolled_at, ce.last_accessed FROM course_enrollments ce
       WHERE ce.student_id = ? AND ce.course_id = ? AND ce.status IN ('active', 'completed')`,
      [req.user.id, req.params.id]
    );

    if (enrollment.length === 0) {
      return res
        .status(403)
        .json({ message: "Vous n'êtes pas inscrit à ce cours" });
    }

    // Récupérer les détails du cours
    const [courses] = await pool.query(
      `SELECT c.*, u.first_name, u.last_name 
       FROM courses c 
       JOIN users u ON c.teacherId = u.id 
       WHERE c.id = ?`,
      [req.params.id]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }

    const course = courses[0];

    // Récupérer les contenus du cours avec l'information de progression
    const [contents] = await pool.query(
      `SELECT cc.*, 
        CASE WHEN sp.completed = 1 THEN TRUE ELSE FALSE END as completed,
        sp.completed_at
       FROM course_contents cc
       LEFT JOIN student_progress sp ON cc.id = sp.content_id AND sp.student_id = ?
       WHERE cc.course_id = ? 
       ORDER BY cc.created_at ASC`,
      [req.user.id, req.params.id]
    );

    // Calculer la progression
    const totalModules = contents.length;
    const completedModules = contents.filter((c) => c.completed).length;
    const calculatedProgress =
      totalModules > 0
        ? Math.round((completedModules / totalModules) * 100)
        : 0;

    // Mettre à jour la progression si elle a changé
    if (enrollment[0].progress !== calculatedProgress) {
      await pool.query(
        `UPDATE course_enrollments SET progress = ? WHERE student_id = ? AND course_id = ?`,
        [calculatedProgress, req.user.id, req.params.id]
      );
    }

    res.json({
      ...course,
      contents,
      progress: calculatedProgress,
      completed_modules: completedModules,
      total_modules: totalModules,
      enrollment_status: enrollment[0].status,
      enrolled_at: enrollment[0].enrolled_at,
      last_accessed: enrollment[0].last_accessed,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Commencer un cours (marquer le premier accès)
exports.startCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const studentId = req.user.id;

    // Vérifier que l'étudiant est inscrit au cours
    const [enrollment] = await pool.query(
      `SELECT id FROM course_enrollments 
       WHERE student_id = ? AND course_id = ? AND status = 'active'`,
      [studentId, courseId]
    );

    if (enrollment.length === 0) {
      return res
        .status(404)
        .json({ message: "Cours non trouvé ou inscription inactive" });
    }

    // Mettre à jour la date de dernier accès
    await pool.query(
      `UPDATE course_enrollments 
       SET last_accessed = NOW() 
       WHERE student_id = ? AND course_id = ?`,
      [studentId, courseId]
    );

    res.json({ message: "Cours commencé avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Marquer un contenu comme complété
exports.markContentComplete = async (req, res) => {
  try {
    const { id: courseId, contentId } = req.params;
    const studentId = req.user.id;

    // Vérifier que l'étudiant est inscrit au cours
    const [enrollment] = await pool.query(
      `SELECT id FROM course_enrollments 
       WHERE student_id = ? AND course_id = ? AND status = 'active'`,
      [studentId, courseId]
    );

    if (enrollment.length === 0) {
      return res
        .status(404)
        .json({ message: "Cours non trouvé ou inscription inactive" });
    }

    // Vérifier que le contenu existe dans ce cours
    const [content] = await pool.query(
      `SELECT id FROM course_contents WHERE id = ? AND course_id = ?`,
      [contentId, courseId]
    );

    if (content.length === 0) {
      return res.status(404).json({ message: "Contenu non trouvé" });
    }

    // Marquer le contenu comme complété (ou mettre à jour s'il existe déjà)
    await pool.query(
      `INSERT INTO student_progress (student_id, content_id, course_id, completed, completed_at)
       VALUES (?, ?, ?, TRUE, NOW())
       ON DUPLICATE KEY UPDATE completed = TRUE, completed_at = NOW()`,
      [studentId, contentId, courseId]
    );

    // Mettre à jour la date de dernier accès du cours
    await pool.query(
      `UPDATE course_enrollments 
       SET last_accessed = NOW() 
       WHERE student_id = ? AND course_id = ?`,
      [studentId, courseId]
    );

    // Calculer la nouvelle progression
    const [progressData] = await pool.query(
      `SELECT 
        (SELECT COUNT(*) FROM course_contents WHERE course_id = ?) as total_modules,
        (SELECT COUNT(*) FROM student_progress WHERE student_id = ? AND course_id = ? AND completed = TRUE) as completed_modules`,
      [courseId, studentId, courseId]
    );

    const progress =
      progressData[0].total_modules > 0
        ? Math.round(
            (progressData[0].completed_modules /
              progressData[0].total_modules) *
              100
          )
        : 0;

    // Si le cours est terminé (100%), mettre à jour le statut
    if (progress === 100) {
      await pool.query(
        `UPDATE course_enrollments 
         SET status = 'completed', completed_at = NOW(), progress = ?
         WHERE student_id = ? AND course_id = ?`,
        [progress, studentId, courseId]
      );
    } else {
      await pool.query(
        `UPDATE course_enrollments 
         SET progress = ?
         WHERE student_id = ? AND course_id = ?`,
        [progress, studentId, courseId]
      );
    }

    res.json({
      message: "Contenu marqué comme complété",
      progress: progress,
      completed_modules: progressData[0].completed_modules,
      total_modules: progressData[0].total_modules,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer les questions de l'étudiant pour un cours
exports.getStudentQuestions = async (req, res) => {
  try {
    const { courseId } = req.query;

    let query = `
      SELECT sq.id, sq.question_text, sq.answer, sq.status, 
             sq.created_at, sq.answered_at, c.title as course_title
      FROM student_questions sq
      JOIN courses c ON sq.course_id = c.id
      WHERE sq.student_id = ?
    `;

    const params = [req.user.id];

    if (courseId) {
      query += ` AND sq.course_id = ?`;
      params.push(courseId);
    }

    query += ` ORDER BY sq.created_at DESC`;

    const [questions] = await pool.query(query, params);
    res.json(questions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Poser une question
exports.askQuestion = async (req, res) => {
  try {
    const { course_id, question_text } = req.body;

    if (!course_id || !question_text) {
      return res.status(400).json({ message: "Données manquantes" });
    }

    // Vérifier que l'étudiant est inscrit au cours et récupérer les infos
    const [enrollment] = await pool.query(
      `SELECT ce.id, c.teacherId, c.title as course_title,
              u.first_name as student_first_name, u.last_name as student_last_name
       FROM course_enrollments ce
       JOIN courses c ON ce.course_id = c.id
       JOIN users u ON ce.student_id = u.id
       WHERE ce.student_id = ? AND ce.course_id = ? AND ce.status IN ('active', 'completed')`,
      [req.user.id, course_id]
    );

    if (enrollment.length === 0) {
      return res
        .status(403)
        .json({ message: "Vous n'êtes pas inscrit à ce cours" });
    }

    const teacher_id = enrollment[0].teacherId;
    const courseName = enrollment[0].course_title;
    const studentName = `${enrollment[0].student_first_name} ${enrollment[0].student_last_name}`;

    // Créer la question
    const [result] = await pool.query(
      `INSERT INTO student_questions (student_id, teacher_id, course_id, question_text, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [req.user.id, teacher_id, course_id, question_text]
    );

    // Notifier l'enseignant
    try {
      await notifyNewStudentQuestion(
        teacher_id,
        studentName,
        courseName,
        question_text
      );
    } catch (notifError) {
      console.error("Erreur notification enseignant:", notifError);
    }

    // Récupérer la question créée
    const [newQuestion] = await pool.query(
      `SELECT sq.id, sq.question_text, sq.answer, sq.status, 
              sq.created_at, sq.answered_at, c.title as course_title
       FROM student_questions sq
       JOIN courses c ON sq.course_id = c.id
       WHERE sq.id = ?`,
      [result.insertId]
    );

    res.status(201).json(newQuestion[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer tous les quiz disponibles pour l'étudiant
exports.getStudentQuizzes = async (req, res) => {
  try {
    const [quizzes] = await pool.query(
      `SELECT 
        a.id, a.title, a.description, a.due_date, a.total_points,
        c.title as course_title, c.id as course_id,
        CASE 
          WHEN asub.id IS NOT NULL THEN 'completed'
          ELSE 'available'
        END as status,
        asub.score,
        asub.submitted_at
       FROM assignments a
       JOIN courses c ON a.course_id = c.id
       JOIN course_enrollments ce ON c.id = ce.course_id
       LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.student_id = ?
       WHERE ce.student_id = ? AND a.type = 'quiz' AND a.status = 'published'
       ORDER BY a.due_date ASC, a.created_at DESC`,
      [req.user.id, req.user.id]
    );
    res.json(quizzes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer un quiz avec ses questions
exports.getQuizById = async (req, res) => {
  try {
    const [quizzes] = await pool.query(
      `SELECT 
        a.*, c.title as course_title,
        asub.id as submission_id, asub.score, asub.submitted_at
       FROM assignments a
       JOIN courses c ON a.course_id = c.id
       JOIN course_enrollments ce ON c.id = ce.course_id
       LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.student_id = ?
       WHERE a.id = ? AND ce.student_id = ? AND a.type = 'quiz'`,
      [req.user.id, req.params.id, req.user.id]
    );

    if (quizzes.length === 0) {
      return res.status(404).json({ message: "Quiz non trouvé" });
    }

    const quiz = quizzes[0];

    // Si déjà soumis, récupérer les réponses
    if (quiz.submission_id) {
      const [questions] = await pool.query(
        `SELECT 
          qq.id, qq.question_text, qq.question_type, qq.points, qq.options,
          qa.answer_text, qa.is_correct, qa.points_earned, qq.correct_answer
         FROM quiz_questions qq
         LEFT JOIN quiz_answers qa ON qq.id = qa.question_id AND qa.submission_id = ?
         WHERE qq.assignment_id = ?
         ORDER BY qq.order_index`,
        [quiz.submission_id, req.params.id]
      );
      quiz.questions = questions;
    } else {
      // Sinon, récupérer seulement les questions sans les réponses correctes
      const [questions] = await pool.query(
        `SELECT id, question_text, question_type, points, options, order_index
         FROM quiz_questions
         WHERE assignment_id = ?
         ORDER BY order_index`,
        [req.params.id]
      );
      quiz.questions = questions;
    }

    res.json(quiz);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Soumettre un quiz avec notation automatique
exports.submitQuiz = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    console.log("🔄 Début soumission quiz...");

    const { answers } = req.body; // { questionId: answerText }
    const quizId = req.params.id;
    const studentId = req.user.id;

    console.log("📋 Données reçues:", { quizId, studentId, answers });

    // Vérifier si déjà soumis
    const [existing] = await connection.query(
      "SELECT id FROM assignment_submissions WHERE assignment_id = ? AND student_id = ?",
      [quizId, studentId]
    );

    if (existing.length > 0) {
      await connection.rollback();
      console.log("❌ Quiz déjà soumis");
      return res.status(400).json({ message: "Quiz déjà soumis" });
    }

    // Récupérer les questions avec réponses correctes
    const [questions] = await connection.query(
      "SELECT * FROM quiz_questions WHERE assignment_id = ? ORDER BY order_index",
      [quizId]
    );

    console.log("❓ Questions trouvées:", questions.length);

    // Créer la soumission
    const [submission] = await connection.query(
      `INSERT INTO assignment_submissions (assignment_id, student_id, status, submitted_at)
       VALUES (?, ?, 'graded', NOW())`,
      [quizId, studentId]
    );

    const submissionId = submission.insertId;
    console.log("📝 Soumission créée:", submissionId);

    let totalScore = 0;
    let totalPoints = 0;

    // Corriger chaque réponse automatiquement
    for (const question of questions) {
      const studentAnswer = answers[question.id] || "";
      let isCorrect = false;
      let pointsEarned = 0;

      totalPoints += parseFloat(question.points);

      // Vérifier la réponse selon le type de question
      if (
        question.question_type === "multiple_choice" ||
        question.question_type === "true_false"
      ) {
        isCorrect =
          studentAnswer.trim().toLowerCase() ===
          question.correct_answer.trim().toLowerCase();
        pointsEarned = isCorrect ? parseFloat(question.points) : 0;
      } else if (question.question_type === "short_answer") {
        // Pour les réponses courtes, vérification exacte (peut être amélioré)
        isCorrect =
          studentAnswer.trim().toLowerCase() ===
          question.correct_answer.trim().toLowerCase();
        pointsEarned = isCorrect ? parseFloat(question.points) : 0;
      }

      totalScore += pointsEarned;

      // Enregistrer la réponse
      await connection.query(
        `INSERT INTO quiz_answers (submission_id, question_id, answer_text, is_correct, points_earned)
         VALUES (?, ?, ?, ?, ?)`,
        [submissionId, question.id, studentAnswer, isCorrect, pointsEarned]
      );
    }

    // Calculer le score en pourcentage
    const scorePercentage =
      totalPoints > 0 ? (totalScore / totalPoints) * 100 : 0;

    console.log("📊 Score calculé:", {
      totalScore,
      totalPoints,
      scorePercentage,
    });

    // Mettre à jour la soumission avec le score
    await connection.query(
      `UPDATE assignment_submissions 
       SET score = ?, graded_at = NOW()
       WHERE id = ?`,
      [scorePercentage.toFixed(2), submissionId]
    );

    console.log("✅ Score mis à jour");

    // Attribution des badges
    try {
      await awardBadges(connection, studentId, quizId, scorePercentage);
      console.log("🏆 Badges attribués");
    } catch (badgeError) {
      console.error("Erreur attribution badges:", badgeError);
      // Ne pas faire échouer la soumission pour une erreur de badge
    }

    await connection.commit();
    console.log("✅ Transaction commitée");

    // Récupérer les badges gagnés
    const [newBadges] = await connection.query(
      `SELECT b.* FROM student_badges sb
       JOIN badges b ON sb.badge_id = b.id
       WHERE sb.student_id = ? AND sb.quiz_id = ?`,
      [studentId, quizId]
    );

    console.log("🏆 Badges récupérés:", newBadges.length);

    // Récupérer les infos du quiz et notifier l'enseignant
    const [quizInfo] = await pool.query(
      `SELECT a.title, a.teacher_id, u.first_name, u.last_name 
       FROM assignments a 
       JOIN users u ON u.id = ?
       WHERE a.id = ?`,
      [studentId, quizId]
    );

    if (quizInfo.length > 0) {
      const quiz = quizInfo[0];

      try {
        // Notifier l'étudiant de son résultat
        await notifyQuizResult(studentId, quiz.title, totalScore, totalPoints);
      } catch (notifError) {
        console.error("Erreur notification étudiant:", notifError);
        // Ne pas faire échouer la soumission pour une erreur de notification
      }

      try {
        // Notifier l'enseignant
        await createNotification(
          quiz.teacher_id,
          "success",
          "Quiz complété",
          `${quiz.first_name} ${quiz.last_name} a terminé le quiz "${
            quiz.title
          }" avec ${scorePercentage.toFixed(0)}%`,
          "quiz"
        );
      } catch (notifError) {
        console.error("Erreur notification enseignant:", notifError);
        // Ne pas faire échouer la soumission pour une erreur de notification
      }
    }

    console.log("✅ Soumission terminée avec succès");

    res.json({
      submissionId,
      score: scorePercentage.toFixed(2),
      totalScore,
      totalPoints,
      badges: newBadges,
      message: "Quiz soumis et corrigé automatiquement",
    });
  } catch (err) {
    await connection.rollback();
    console.error("❌ Erreur lors de la soumission:", err);
    console.error("❌ Stack trace:", err.stack);
    res.status(500).json({
      message: "Erreur lors de la soumission",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  } finally {
    connection.release();
  }
};

// Fonction pour attribuer les badges
async function awardBadges(connection, studentId, quizId, scorePercentage) {
  // Compter le nombre de quiz complétés
  const [quizCount] = await connection.query(
    `SELECT COUNT(*) as count FROM assignment_submissions 
     WHERE student_id = ? AND status = 'graded'`,
    [studentId]
  );

  const completedQuizzes = quizCount[0].count;

  // Récupérer tous les badges
  const [badges] = await connection.query("SELECT * FROM badges");

  for (const badge of badges) {
    let shouldAward = false;

    if (
      badge.criteria_type === "quiz_completion" &&
      completedQuizzes >= badge.criteria_value
    ) {
      // Vérifier si le badge n'a pas déjà été attribué
      const [existing] = await connection.query(
        "SELECT id FROM student_badges WHERE student_id = ? AND badge_id = ?",
        [studentId, badge.id]
      );

      if (existing.length === 0) {
        shouldAward = true;
      }
    } else if (
      badge.criteria_type === "quiz_score" &&
      scorePercentage >= badge.criteria_value
    ) {
      shouldAward = true;
    }

    if (shouldAward) {
      await connection.query(
        `INSERT INTO student_badges (student_id, badge_id, quiz_id, earned_at)
         VALUES (?, ?, ?, NOW())`,
        [studentId, badge.id, quizId]
      );
    }
  }
}

// Récupérer les badges de l'étudiant
exports.getStudentBadges = async (req, res) => {
  try {
    const [badges] = await pool.query(
      `SELECT b.*, sb.earned_at, a.title as quiz_title
       FROM student_badges sb
       JOIN badges b ON sb.badge_id = b.id
       LEFT JOIN assignments a ON sb.quiz_id = a.id
       WHERE sb.student_id = ?
       ORDER BY sb.earned_at DESC`,
      [req.user.id]
    );
    res.json(badges);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer tous les cours disponibles (pour inscription) - exclut les cours déjà inscrits
exports.getAvailableCourses = async (req, res) => {
  try {
    const studentId = req.user.id;

    const [courses] = await pool.query(
      `SELECT 
        c.id, 
        c.title, 
        c.description, 
        c.createdAt,
        u.id as teacher_id,
        u.first_name as teacher_first_name, 
        u.last_name as teacher_last_name,
        (SELECT COUNT(DISTINCT student_id) FROM course_enrollments WHERE course_id = c.id AND status = 'active') as students_count,
        (SELECT COUNT(*) FROM course_contents WHERE course_id = c.id) as modules_count
       FROM courses c
       JOIN users u ON c.teacherId = u.id
       WHERE c.id NOT IN (
         SELECT course_id FROM course_enrollments 
         WHERE student_id = ? AND status IN ('active', 'completed')
       )
       ORDER BY c.createdAt DESC`,
      [studentId]
    );

    // Formater les cours
    const coursesWithStatus = courses.map((course) => ({
      ...course,
      instructor: `${course.teacher_first_name} ${course.teacher_last_name}`,
      is_enrolled: false,
    }));

    res.json(coursesWithStatus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// S'inscrire à un cours
exports.enrollInCourse = async (req, res) => {
  try {
    const studentId = req.user.id;
    const courseId = req.params.courseId;

    // Vérifier que le cours existe
    const [courses] = await pool.query(
      `SELECT c.*, u.first_name, u.last_name 
       FROM courses c 
       JOIN users u ON c.teacherId = u.id 
       WHERE c.id = ?`,
      [courseId]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }

    // Vérifier si déjà inscrit
    const [existingEnrollment] = await pool.query(
      `SELECT id, status FROM course_enrollments 
       WHERE student_id = ? AND course_id = ?`,
      [studentId, courseId]
    );

    if (existingEnrollment.length > 0) {
      if (existingEnrollment[0].status === "active") {
        return res
          .status(400)
          .json({ message: "Vous êtes déjà inscrit à ce cours" });
      } else {
        // Réactiver l'inscription
        await pool.query(
          `UPDATE course_enrollments SET status = 'active', enrolled_at = NOW() 
           WHERE id = ?`,
          [existingEnrollment[0].id]
        );
        return res.json({
          message: "Inscription réactivée avec succès",
          course: courses[0],
        });
      }
    }

    // Créer l'inscription
    const [result] = await pool.query(
      `INSERT INTO course_enrollments (student_id, course_id, status, enrolled_at)
       VALUES (?, ?, 'active', NOW())`,
      [studentId, courseId]
    );

    res.status(201).json({
      message: "Inscription réussie",
      enrollment_id: result.insertId,
      course: {
        ...courses[0],
        instructor: `${courses[0].first_name} ${courses[0].last_name}`,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de l'inscription" });
  }
};

// Se désinscrire d'un cours
exports.unenrollFromCourse = async (req, res) => {
  try {
    const studentId = req.user.id;
    const courseId = req.params.courseId;

    const [result] = await pool.query(
      `UPDATE course_enrollments SET status = 'inactive' 
       WHERE student_id = ? AND course_id = ? AND status = 'active'`,
      [studentId, courseId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Inscription non trouvée" });
    }

    res.json({ message: "Désinscription réussie" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de la désinscription" });
  }
};

// Prévisualiser un cours (sans être inscrit)
exports.previewCourse = async (req, res) => {
  try {
    const courseId = req.params.id;

    // Récupérer les détails du cours
    const [courses] = await pool.query(
      `SELECT c.*, u.first_name, u.last_name,
        (SELECT COUNT(DISTINCT student_id) FROM course_enrollments WHERE course_id = c.id AND status = 'active') as students_count
       FROM courses c 
       JOIN users u ON c.teacherId = u.id 
       WHERE c.id = ?`,
      [courseId]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }

    const course = courses[0];

    // Récupérer les contenus du cours (sans les fichiers, juste les titres)
    const [contents] = await pool.query(
      `SELECT id, title, content_type, created_at
       FROM course_contents
       WHERE course_id = ? 
       ORDER BY created_at ASC`,
      [courseId]
    );

    // Récupérer le nombre de quiz
    const [quizCount] = await pool.query(
      `SELECT COUNT(*) as count FROM assignments WHERE course_id = ? AND type = 'quiz' AND status = 'published'`,
      [courseId]
    );

    // Vérifier si l'étudiant est inscrit
    const [enrollment] = await pool.query(
      `SELECT id FROM course_enrollments WHERE student_id = ? AND course_id = ? AND status = 'active'`,
      [req.user.id, courseId]
    );

    res.json({
      ...course,
      instructor: `${course.first_name} ${course.last_name}`,
      contents: contents,
      total_modules: contents.length,
      quiz_count: quizCount[0].count,
      is_enrolled: enrollment.length > 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
