const { pool } = require("../../config/db");
const {
  notifyQuestionAnswered,
} = require("../notifications/notifications.service");

// Récupérer les questions des étudiants pour un cours
exports.getCourseQuestions = async (req, res) => {
  try {
    const { courseId } = req.query;

    let query = `
      SELECT 
        sq.id, sq.question_text, sq.answer, sq.status, 
        sq.created_at, sq.answered_at,
        u.first_name as student_first_name, 
        u.last_name as student_last_name,
        c.title as course_title
      FROM student_questions sq
      JOIN users u ON sq.student_id = u.id
      JOIN courses c ON sq.course_id = c.id
      WHERE sq.teacher_id = ?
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

// Répondre à une question d'étudiant
exports.answerQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const { answer } = req.body;

    if (!answer || !answer.trim()) {
      return res
        .status(400)
        .json({ message: "La réponse ne peut pas être vide" });
    }

    // Vérifier que la question appartient à cet enseignant et récupérer les infos
    const [questions] = await pool.query(
      `SELECT sq.id, sq.student_id, c.title as course_title,
              t.first_name as teacher_first_name, t.last_name as teacher_last_name
       FROM student_questions sq
       JOIN courses c ON sq.course_id = c.id
       JOIN users t ON sq.teacher_id = t.id
       WHERE sq.id = ? AND sq.teacher_id = ?`,
      [questionId, req.user.id]
    );

    if (questions.length === 0) {
      return res.status(404).json({ message: "Question non trouvée" });
    }

    const studentId = questions[0].student_id;
    const courseName = questions[0].course_title;
    const teacherName = `${questions[0].teacher_first_name} ${questions[0].teacher_last_name}`;

    // Mettre à jour la question avec la réponse
    await pool.query(
      `UPDATE student_questions 
       SET answer = ?, status = 'answered', answered_at = NOW() 
       WHERE id = ?`,
      [answer.trim(), questionId]
    );

    // Notifier l'étudiant
    try {
      await notifyQuestionAnswered(studentId, teacherName, courseName, answer);
    } catch (notifError) {
      console.error("Erreur notification étudiant:", notifError);
    }

    // Récupérer la question mise à jour
    const [updatedQuestion] = await pool.query(
      `SELECT 
        sq.id, sq.question_text, sq.answer, sq.status, 
        sq.created_at, sq.answered_at,
        u.first_name as student_first_name, 
        u.last_name as student_last_name,
        c.title as course_title
       FROM student_questions sq
       JOIN users u ON sq.student_id = u.id
       JOIN courses c ON sq.course_id = c.id
       WHERE sq.id = ?`,
      [questionId]
    );

    res.json(updatedQuestion[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
