const { pool } = require("./src/config/db");

async function debugStudentCourses() {
  try {
    console.log("🔍 Débogage des cours étudiants\n");

    // 1. Vérifier les étudiants
    const [students] = await pool.query(
      "SELECT id, email, role FROM users WHERE role = 'etudiant'"
    );
    console.log("📚 Étudiants dans la base :");
    console.table(students);

    if (students.length === 0) {
      console.log("❌ Aucun étudiant trouvé !");
      process.exit();
    }

    // 2. Vérifier les inscriptions
    const [enrollments] = await pool.query(
      "SELECT student_id, COUNT(*) as count FROM course_enrollments GROUP BY student_id"
    );
    console.log("\n📊 Inscriptions par étudiant :");
    console.table(enrollments);

    // 3. Tester la requête API pour le premier étudiant
    const studentId = students[0].id;
    console.log(`\n🧪 Test de la requête API pour l'étudiant ID: ${studentId}`);

    const [courses] = await pool.query(
      `SELECT 
        c.id, c.title, c.description, c.createdAt,
        u.first_name, u.last_name,
        ce.enrolled_at,
        (SELECT COUNT(*) FROM course_contents WHERE course_id = c.id) as total_modules,
        (SELECT COUNT(*) FROM course_contents cc 
         LEFT JOIN student_progress sp ON cc.id = sp.content_id AND sp.student_id = ?
         WHERE cc.course_id = c.id AND sp.completed = 1) as completed_modules
       FROM course_enrollments ce
       JOIN courses c ON ce.course_id = c.id
       JOIN users u ON c.teacherId = u.id
       WHERE ce.student_id = ? AND ce.status = 'active'
       ORDER BY ce.enrolled_at DESC`,
      [studentId, studentId]
    );

    console.log(`\n✅ Cours trouvés : ${courses.length}`);
    if (courses.length > 0) {
      console.table(courses.slice(0, 5));
    } else {
      console.log("❌ Aucun cours trouvé pour cet étudiant !");

      // Vérifier pourquoi
      const [check] = await pool.query(
        "SELECT * FROM course_enrollments WHERE student_id = ? LIMIT 5",
        [studentId]
      );
      console.log("\n🔍 Inscriptions brutes pour cet étudiant :");
      console.table(check);
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    process.exit();
  }
}

debugStudentCourses();
