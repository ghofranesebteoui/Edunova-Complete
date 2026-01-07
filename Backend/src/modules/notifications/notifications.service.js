const { pool } = require("../../config/db");

// Créer une notification
const createNotification = async (
  userId,
  type,
  title,
  message,
  category = null
) => {
  try {
    const sql = `
      INSERT INTO notifications (user_id, type, title, message, category, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, NOW())
    `;
    const [result] = await pool.query(sql, [
      userId,
      type,
      title,
      message,
      category,
    ]);
    return result.insertId;
  } catch (error) {
    console.error("Erreur création notification:", error);
    return null;
  }
};

// Notification pour nouveau message
const notifyNewMessage = async (receiverId, senderName, messagePreview) => {
  const title = "Nouveau message";
  const message = `${senderName} vous a envoyé un message: "${messagePreview.substring(
    0,
    50
  )}${messagePreview.length > 50 ? "..." : ""}"`;
  return await createNotification(
    receiverId,
    "info",
    title,
    message,
    "message"
  );
};

// Notification pour deadline proche (quiz/devoir)
const notifyDeadlineApproaching = async (
  userId,
  assignmentTitle,
  dueDate,
  daysLeft
) => {
  const title = "Deadline proche";
  let message;
  if (daysLeft === 0) {
    message = `Le devoir "${assignmentTitle}" doit être rendu aujourd'hui!`;
  } else if (daysLeft === 1) {
    message = `Le devoir "${assignmentTitle}" doit être rendu demain!`;
  } else {
    message = `Le devoir "${assignmentTitle}" doit être rendu dans ${daysLeft} jours`;
  }
  return await createNotification(
    userId,
    "warning",
    title,
    message,
    "assignment"
  );
};

// Notification pour résultat de quiz
const notifyQuizResult = async (userId, quizTitle, score, totalPoints) => {
  const percentage = Math.round((score / totalPoints) * 100);
  const title = "Résultat de quiz";
  const message = `Vous avez obtenu ${percentage}% au quiz "${quizTitle}"`;
  const type =
    percentage >= 70 ? "success" : percentage >= 50 ? "info" : "warning";
  return await createNotification(userId, type, title, message, "quiz");
};

// Notification pour nouveau contenu de cours
const notifyNewCourseContent = async (userId, courseName, contentTitle) => {
  const title = "Nouveau contenu disponible";
  const message = `Un nouveau contenu "${contentTitle}" a été ajouté au cours "${courseName}"`;
  return await createNotification(userId, "info", title, message, "course");
};

// Notification pour inscription à un cours
const notifyCourseEnrollment = async (userId, courseName) => {
  const title = "Inscription confirmée";
  const message = `Vous êtes maintenant inscrit au cours "${courseName}"`;
  return await createNotification(userId, "success", title, message, "course");
};

// Notification pour nouveau quiz disponible
const notifyNewQuiz = async (userId, quizTitle, courseName) => {
  const title = "Nouveau quiz disponible";
  const message = `Un nouveau quiz "${quizTitle}" est disponible dans le cours "${courseName}"`;
  return await createNotification(userId, "info", title, message, "quiz");
};

// Notification pour quiz complété (pour l'enseignant)
const notifyQuizCompleted = async (
  teacherId,
  studentName,
  quizTitle,
  score,
  totalPoints
) => {
  const percentage = Math.round((score / totalPoints) * 100);
  const title = "Quiz complété";
  const message = `${studentName} a terminé le quiz "${quizTitle}" avec ${percentage}%`;
  return await createNotification(teacherId, "success", title, message, "quiz");
};

// Notification pour nouveau devoir assigné
const notifyNewAssignment = async (
  userId,
  assignmentTitle,
  courseName,
  dueDate
) => {
  const title = "Nouveau devoir assigné";
  const dueDateStr = new Date(dueDate).toLocaleDateString("fr-FR");
  const message = `Un nouveau devoir "${assignmentTitle}" a été assigné dans le cours "${courseName}". À rendre le ${dueDateStr}`;
  return await createNotification(userId, "info", title, message, "assignment");
};

// Notification pour devoir rendu (pour l'enseignant)
const notifyAssignmentSubmitted = async (
  teacherId,
  studentName,
  assignmentTitle
) => {
  const title = "Devoir rendu";
  const message = `${studentName} a rendu le devoir "${assignmentTitle}"`;
  return await createNotification(
    teacherId,
    "info",
    title,
    message,
    "assignment"
  );
};

// Notification pour session/cours programmé
const notifyScheduledSession = async (
  userId,
  sessionTitle,
  sessionDate,
  location
) => {
  const title = "Session programmée";
  const dateStr = new Date(sessionDate).toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const message = `Session "${sessionTitle}" programmée le ${dateStr}${
    location ? ` en ${location}` : ""
  }`;
  return await createNotification(userId, "info", title, message, "calendar");
};

// Notification pour rappel de session (24h avant)
const notifySessionReminder = async (
  userId,
  sessionTitle,
  sessionDate,
  location
) => {
  const title = "Rappel de session";
  const dateStr = new Date(sessionDate).toLocaleDateString("fr-FR", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  const message = `Rappel: Session "${sessionTitle}" demain ${dateStr}${
    location ? ` en ${location}` : ""
  }`;
  return await createNotification(
    userId,
    "warning",
    title,
    message,
    "calendar"
  );
};

// Notification pour nouveau badge obtenu
const notifyBadgeEarned = async (userId, badgeName, description) => {
  const title = "Nouveau badge obtenu !";
  const message = `Félicitations ! Vous avez obtenu le badge "${badgeName}": ${description}`;
  return await createNotification(
    userId,
    "success",
    title,
    message,
    "achievement"
  );
};

// Notification pour nouvelle question d'étudiant (pour l'enseignant)
const notifyNewStudentQuestion = async (
  teacherId,
  studentName,
  courseName,
  questionPreview
) => {
  const title = "Nouvelle question d'étudiant";
  const preview =
    questionPreview.length > 50
      ? questionPreview.substring(0, 50) + "..."
      : questionPreview;
  const message = `${studentName} a posé une question dans "${courseName}": "${preview}"`;
  return await createNotification(
    teacherId,
    "info",
    title,
    message,
    "question"
  );
};

// Notification pour réponse à une question (pour l'étudiant)
const notifyQuestionAnswered = async (
  studentId,
  teacherName,
  courseName,
  answerPreview
) => {
  const title = "Réponse à votre question";
  const preview =
    answerPreview.length > 50
      ? answerPreview.substring(0, 50) + "..."
      : answerPreview;
  const message = `${teacherName} a répondu à votre question dans "${courseName}": "${preview}"`;
  return await createNotification(
    studentId,
    "success",
    title,
    message,
    "question"
  );
};

// Notification pour cours terminé avec succès
const notifyCourseCompleted = async (
  userId,
  courseName,
  completionPercentage
) => {
  const title = "Cours terminé !";
  const message = `Félicitations ! Vous avez terminé le cours "${courseName}" avec ${completionPercentage}% de réussite`;
  return await createNotification(userId, "success", title, message, "course");
};

// Notification pour nouvel étudiant inscrit (pour l'enseignant)
const notifyNewStudentEnrolled = async (teacherId, studentName, courseName) => {
  const title = "Nouvel étudiant inscrit";
  const message = `${studentName} s'est inscrit à votre cours "${courseName}"`;
  return await createNotification(teacherId, "info", title, message, "course");
};

// Vérifier les sessions programmées et créer des rappels
const checkUpcomingSessions = async () => {
  try {
    // Récupérer les sessions dans les prochaines 24 heures sans rappel
    const sql = `
      SELECT 
        s.id, s.title, s.scheduled_date, s.location,
        c.title as course_title,
        ce.student_id,
        u.first_name, u.last_name
      FROM schedule s
      JOIN courses c ON s.course_id = c.id
      JOIN course_enrollments ce ON c.id = ce.course_id AND ce.status = 'active'
      JOIN users u ON ce.student_id = u.id
      WHERE s.scheduled_date IS NOT NULL 
        AND s.scheduled_date BETWEEN DATE_ADD(NOW(), INTERVAL 20 HOUR) AND DATE_ADD(NOW(), INTERVAL 28 HOUR)
        AND s.status = 'active'
        AND NOT EXISTS (
          SELECT 1 FROM notifications n 
          WHERE n.user_id = ce.student_id 
            AND n.category = 'calendar'
            AND n.title = 'Rappel de session'
            AND n.message LIKE CONCAT('%', s.title, '%')
            AND DATE(n.created_at) = CURDATE()
        )
    `;

    const [sessions] = await pool.query(sql);

    for (const session of sessions) {
      await notifySessionReminder(
        session.student_id,
        session.title,
        session.scheduled_date,
        session.location
      );
    }

    console.log(`[Notifications] ${sessions.length} rappels de session créés`);
  } catch (error) {
    console.error("Erreur vérification sessions:", error);
  }
};

// Vérifier les deadlines proches et créer des notifications
const checkUpcomingDeadlines = async () => {
  try {
    // Récupérer les devoirs avec deadline dans les 3 prochains jours
    const sql = `
      SELECT 
        a.id, a.title, a.due_date,
        ce.student_id,
        u.first_name, u.last_name
      FROM assignments a
      JOIN courses c ON a.course_id = c.id
      JOIN course_enrollments ce ON c.id = ce.course_id AND ce.status = 'active'
      JOIN users u ON ce.student_id = u.id
      WHERE a.due_date IS NOT NULL 
        AND a.due_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 3 DAY)
        AND a.status = 'active'
        AND NOT EXISTS (
          SELECT 1 FROM notifications n 
          WHERE n.user_id = ce.student_id 
            AND n.category = 'assignment'
            AND n.title = 'Deadline proche'
            AND n.message LIKE CONCAT('%', a.title, '%')
            AND DATE(n.created_at) = CURDATE()
        )
    `;

    const [deadlines] = await pool.query(sql);

    for (const deadline of deadlines) {
      const dueDate = new Date(deadline.due_date);
      const now = new Date();
      const diffTime = dueDate - now;
      const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (daysLeft >= 0 && daysLeft <= 3) {
        await notifyDeadlineApproaching(
          deadline.student_id,
          deadline.title,
          deadline.due_date,
          daysLeft
        );
      }
    }

    console.log(
      `[Notifications] ${deadlines.length} notifications de deadline créées`
    );
  } catch (error) {
    console.error("Erreur vérification deadlines:", error);
  }
};

// Vérifier les messages non lus et créer des rappels
const checkUnreadMessages = async () => {
  try {
    // Récupérer les messages non lus vieux de plus d'une heure sans notification
    const sql = `
      SELECT 
        m.id, m.message, m.receiver_id, m.created_at,
        sender.first_name as sender_first_name,
        sender.last_name as sender_last_name
      FROM messages m
      JOIN users sender ON m.sender_id = sender.id
      WHERE m.is_read = FALSE
        AND m.created_at < DATE_SUB(NOW(), INTERVAL 1 HOUR)
        AND NOT EXISTS (
          SELECT 1 FROM notifications n 
          WHERE n.user_id = m.receiver_id 
            AND n.category = 'message'
            AND n.created_at > m.created_at
        )
      LIMIT 50
    `;

    const [unreadMessages] = await pool.query(sql);

    for (const msg of unreadMessages) {
      const senderName = `${msg.sender_first_name} ${msg.sender_last_name}`;
      await createNotification(
        msg.receiver_id,
        "info",
        "Message non lu",
        `Vous avez un message non lu de ${senderName}`,
        "message"
      );
    }
  } catch (error) {
    console.error("Erreur vérification messages non lus:", error);
  }
};

module.exports = {
  createNotification,
  notifyNewMessage,
  notifyDeadlineApproaching,
  notifyQuizResult,
  notifyNewCourseContent,
  notifyCourseEnrollment,
  notifyNewQuiz,
  notifyQuizCompleted,
  notifyNewAssignment,
  notifyAssignmentSubmitted,
  notifyScheduledSession,
  notifySessionReminder,
  notifyBadgeEarned,
  notifyCourseCompleted,
  notifyNewStudentEnrolled,
  notifyNewStudentQuestion,
  notifyQuestionAnswered,
  checkUpcomingDeadlines,
  checkUpcomingSessions,
  checkUnreadMessages,
};
