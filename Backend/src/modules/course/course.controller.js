const { pool } = require("../../config/db");
const path = require("path");
const fs = require("fs");

// Récupérer les cours de l'enseignant
exports.getTeacherCourses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, u.first_name, u.last_name,
       (SELECT COUNT(*) FROM course_contents WHERE course_id = c.id) as contents_count,
       (SELECT COUNT(DISTINCT student_id) FROM course_enrollments WHERE course_id = c.id AND status = 'active') as students_count
       FROM courses c 
       JOIN users u ON c.teacherId = u.id 
       WHERE c.teacherId = ? 
       ORDER BY c.createdAt DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer les statistiques de l'enseignant
exports.getTeacherStats = async (req, res) => {
  try {
    // Compter les devoirs à corriger
    const [pendingSubmissions] = await pool.query(
      `SELECT COUNT(*) as count 
       FROM assignment_submissions asub
       JOIN assignments a ON asub.assignment_id = a.id
       WHERE a.teacher_id = ? AND asub.status = 'submitted'`,
      [req.user.id]
    );

    res.json({
      pendingEvaluations: pendingSubmissions[0]?.count || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer un cours par ID avec ses contenus
exports.getCourseById = async (req, res) => {
  try {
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

    // Récupérer les contenus du cours
    const [contents] = await pool.query(
      `SELECT * FROM course_contents WHERE course_id = ? ORDER BY created_at ASC`,
      [req.params.id]
    );

    res.json({ ...course, contents });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Créer un cours
exports.createCourse = async (req, res) => {
  const { title, description = "" } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO courses (title, description, teacherId) VALUES (?, ?, ?)",
      [title, description, req.user.id]
    );

    const [newCourse] = await pool.query(
      `SELECT c.*, u.first_name, u.last_name 
       FROM courses c 
       JOIN users u ON c.teacherId = u.id 
       WHERE c.id = ?`,
      [result.insertId]
    );

    res.status(201).json(newCourse[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur création" });
  }
};

// Récupérer les top 5 cours les plus suivis (pour landing page)
exports.getTopCourses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.title, c.description,
       u.first_name, u.last_name,
       COUNT(DISTINCT ce.student_id) as students_count
       FROM courses c 
       JOIN users u ON c.teacherId = u.id 
       LEFT JOIN course_enrollments ce ON c.id = ce.course_id AND ce.status = 'active'
       GROUP BY c.id, c.title, c.description, u.first_name, u.last_name
       ORDER BY students_count DESC
       LIMIT 5`
    );
    res.json(rows);
  } catch (err) {
    console.error("Error in getTopCourses:", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Récupérer tous les cours disponibles (pour landing page)
exports.getAllAvailableCourses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.title, c.description, c.createdAt,
       u.first_name, u.last_name,
       COUNT(DISTINCT ce.student_id) as students_count,
       (SELECT COUNT(*) FROM course_contents WHERE course_id = c.id) as contents_count
       FROM courses c 
       JOIN users u ON c.teacherId = u.id 
       LEFT JOIN course_enrollments ce ON c.id = ce.course_id AND ce.status = 'active'
       GROUP BY c.id, c.title, c.description, c.createdAt, u.first_name, u.last_name
       ORDER BY c.createdAt DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error("Error in getAllAvailableCourses:", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Mettre à jour un cours
exports.updateCourse = async (req, res) => {
  const { title, description } = req.body;
  try {
    await pool.query(
      "UPDATE courses SET title = ?, description = ?, updatedAt = NOW() WHERE id = ? AND teacherId = ?",
      [title, description, req.params.id, req.user.id]
    );

    const [updated] = await pool.query(
      `SELECT c.*, u.first_name, u.last_name 
       FROM courses c 
       JOIN users u ON c.teacherId = u.id 
       WHERE c.id = ?`,
      [req.params.id]
    );

    if (updated.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: "Erreur mise à jour" });
  }
};

// Supprimer un cours
exports.deleteCourse = async (req, res) => {
  try {
    // Supprimer d'abord les contenus associés
    const [contents] = await pool.query(
      "SELECT file_path FROM course_contents WHERE course_id = ? AND content_type != ?",
      [req.params.id, "link"]
    );

    // Supprimer les fichiers physiques
    for (const content of contents) {
      if (content.file_path) {
        const filePath = path.join(
          __dirname,
          "../../../uploads",
          content.file_path
        );
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }

    await pool.query("DELETE FROM course_contents WHERE course_id = ?", [
      req.params.id,
    ]);

    const [result] = await pool.query(
      "DELETE FROM courses WHERE id = ? AND teacherId = ?",
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur suppression" });
  }
};

// Ajouter un contenu (fichier uploadé)
exports.addContent = async (req, res) => {
  try {
    const { id: courseId } = req.params;
    const { title } = req.body;

    // Vérifier que le cours appartient à l'enseignant
    const [courses] = await pool.query(
      "SELECT id FROM courses WHERE id = ? AND teacherId = ?",
      [courseId, req.user.id]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Aucun fichier fourni" });
    }

    const file = req.file;
    const contentType = getContentType(file.mimetype);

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

    const [newContent] = await pool.query(
      "SELECT * FROM course_contents WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json(newContent[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur ajout contenu" });
  }
};

// Ajouter un lien (vidéo YouTube, etc.)
exports.addLink = async (req, res) => {
  try {
    const { id: courseId } = req.params;
    const { title, url } = req.body;

    if (!url) {
      return res.status(400).json({ message: "URL requise" });
    }

    // Vérifier que le cours appartient à l'enseignant
    const [courses] = await pool.query(
      "SELECT id FROM courses WHERE id = ? AND teacherId = ?",
      [courseId, req.user.id]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }

    const contentType = isVideoUrl(url) ? "video" : "link";
    const contentTitle =
      title || (contentType === "video" ? "Vidéo" : "Lien externe");

    const [result] = await pool.query(
      `INSERT INTO course_contents (course_id, content_type, title, url) VALUES (?, ?, ?, ?)`,
      [courseId, contentType, contentTitle, url]
    );

    const [newContent] = await pool.query(
      "SELECT * FROM course_contents WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json(newContent[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur ajout lien" });
  }
};

// Modifier un contenu
exports.updateContent = async (req, res) => {
  try {
    const { id: courseId, contentId } = req.params;
    const { title, description } = req.body;

    // Vérifier que le cours appartient à l'enseignant
    const [courses] = await pool.query(
      "SELECT id FROM courses WHERE id = ? AND teacherId = ?",
      [courseId, req.user.id]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }

    // Vérifier que le contenu existe
    const [contents] = await pool.query(
      "SELECT * FROM course_contents WHERE id = ? AND course_id = ?",
      [contentId, courseId]
    );

    if (contents.length === 0) {
      return res.status(404).json({ message: "Contenu non trouvé" });
    }

    // Mettre à jour le contenu (seulement le titre)
    await pool.query("UPDATE course_contents SET title = ? WHERE id = ?", [
      title || contents[0].title,
      contentId,
    ]);

    // Récupérer le contenu mis à jour
    const [updatedContent] = await pool.query(
      "SELECT * FROM course_contents WHERE id = ?",
      [contentId]
    );

    res.json({
      message: "Contenu mis à jour avec succès",
      content: updatedContent[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur modification contenu" });
  }
};

// Supprimer un contenu
exports.deleteContent = async (req, res) => {
  try {
    const { id: courseId, contentId } = req.params;

    // Vérifier que le cours appartient à l'enseignant
    const [courses] = await pool.query(
      "SELECT id FROM courses WHERE id = ? AND teacherId = ?",
      [courseId, req.user.id]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }

    // Récupérer le contenu pour supprimer le fichier si nécessaire
    const [contents] = await pool.query(
      "SELECT * FROM course_contents WHERE id = ? AND course_id = ?",
      [contentId, courseId]
    );

    if (contents.length === 0) {
      return res.status(404).json({ message: "Contenu non trouvé" });
    }

    const content = contents[0];

    // Supprimer le fichier physique si c'est un fichier uploadé
    if (content.file_path) {
      const filePath = path.join(
        __dirname,
        "../../../uploads",
        content.file_path
      );
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await pool.query("DELETE FROM course_contents WHERE id = ?", [contentId]);

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur suppression contenu" });
  }
};

// Helpers
function getContentType(mimetype) {
  if (mimetype.startsWith("video/")) return "video";
  if (mimetype === "application/pdf") return "pdf";
  if (mimetype.startsWith("image/")) return "image";
  return "file";
}

function isVideoUrl(url) {
  return (
    url.includes("youtube.com") ||
    url.includes("youtu.be") ||
    url.includes("vimeo.com")
  );
}

// Récupérer les étudiants inscrits aux cours de l'enseignant
exports.getTeacherStudents = async (req, res) => {
  try {
    const teacherId = req.user.id;

    // Récupérer tous les étudiants inscrits aux cours de cet enseignant
    const [students] = await pool.query(
      `SELECT DISTINCT 
        u.id,
        u.fullname,
        u.email,
        u.createdAt as member_since,
        (SELECT COUNT(DISTINCT ce2.course_id) 
         FROM course_enrollments ce2 
         JOIN courses c2 ON ce2.course_id = c2.id 
         WHERE ce2.student_id = u.id AND c2.teacherId = ? AND ce2.status = 'active') as enrolled_courses_count,
        (SELECT GROUP_CONCAT(c3.title SEPARATOR ', ') 
         FROM course_enrollments ce3 
         JOIN courses c3 ON ce3.course_id = c3.id 
         WHERE ce3.student_id = u.id AND c3.teacherId = ? AND ce3.status = 'active') as course_names,
        ce.enrolled_at as last_enrollment_date
       FROM users u
       JOIN course_enrollments ce ON u.id = ce.student_id
       JOIN courses c ON ce.course_id = c.id
       WHERE c.teacherId = ? AND ce.status = 'active' AND u.role = 'etudiant'
       ORDER BY ce.enrolled_at DESC`,
      [teacherId, teacherId, teacherId]
    );

    res.json(students);
  } catch (err) {
    console.error("Erreur getTeacherStudents:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer les étudiants d'un cours spécifique
exports.getCourseStudents = async (req, res) => {
  try {
    const courseId = req.params.id;
    const teacherId = req.user.id;

    // Vérifier que le cours appartient à l'enseignant
    const [courses] = await pool.query(
      "SELECT id, title FROM courses WHERE id = ? AND teacherId = ?",
      [courseId, teacherId]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }

    // Récupérer les étudiants du cours
    const [students] = await pool.query(
      `SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        ce.enrolled_at,
        ce.status,
        ce.progress
       FROM users u
       JOIN course_enrollments ce ON u.id = ce.student_id
       WHERE ce.course_id = ? AND ce.status = 'active'
       ORDER BY ce.enrolled_at DESC`,
      [courseId]
    );

    res.json({
      course: courses[0],
      students: students,
    });
  } catch (err) {
    console.error("Erreur getCourseStudents:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
