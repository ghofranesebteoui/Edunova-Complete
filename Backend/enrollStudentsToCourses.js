const { pool } = require("./src/config/db");

async function enrollStudentsToCourses() {
  try {
    console.log("🔄 Inscription des étudiants aux cours...");

    // Récupérer tous les étudiants
    const [students] = await pool.query(
      "SELECT id, email FROM users WHERE role = 'etudiant'"
    );

    if (students.length === 0) {
      console.log("❌ Aucun étudiant trouvé");
      return;
    }

    // Récupérer tous les cours
    const [courses] = await pool.query("SELECT id, title FROM courses");

    if (courses.length === 0) {
      console.log("❌ Aucun cours trouvé");
      return;
    }

    console.log(`📚 ${students.length} étudiant(s) trouvé(s)`);
    console.log(`📖 ${courses.length} cours trouvé(s)`);

    // Inscrire chaque étudiant à tous les cours (ou une sélection)
    for (const student of students) {
      for (const course of courses) {
        // Vérifier si l'inscription existe déjà
        const [existing] = await pool.query(
          "SELECT id FROM course_enrollments WHERE student_id = ? AND course_id = ?",
          [student.id, course.id]
        );

        if (existing.length === 0) {
          await pool.query(
            "INSERT INTO course_enrollments (student_id, course_id, status, enrolled_at) VALUES (?, ?, 'active', NOW())",
            [student.id, course.id]
          );
          console.log(`✅ ${student.email} inscrit au cours "${course.title}"`);
        } else {
          console.log(
            `ℹ️  ${student.email} déjà inscrit au cours "${course.title}"`
          );
        }
      }
    }

    console.log("✅ Inscriptions terminées !");
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    process.exit();
  }
}

enrollStudentsToCourses();
