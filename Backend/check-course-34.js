const { pool } = require("./src/config/db");

async function checkCourse34() {
  try {
    console.log("🔍 Vérification du cours ID 34...\n");

    // Vérifier si le cours existe
    const [courses] = await pool.query(
      `SELECT 
        c.id,
        c.title,
        c.description,
        c.teacherId,
        u.first_name as teacher_first_name,
        u.last_name as teacher_last_name
       FROM courses c
       LEFT JOIN users u ON c.teacherId = u.id
       WHERE c.id = 34`
    );

    if (courses.length === 0) {
      console.log("❌ Le cours ID 34 n'existe pas");

      // Afficher les cours existants
      const [allCourses] = await pool.query(
        `SELECT 
          c.id,
          c.title,
          u.first_name as teacher_first_name,
          u.last_name as teacher_last_name
         FROM courses c
         LEFT JOIN users u ON c.teacherId = u.id
         ORDER BY c.id DESC
         LIMIT 10`
      );

      console.log("\n📚 Derniers cours créés:");
      allCourses.forEach((course) => {
        console.log(
          `   - ID ${course.id}: "${course.title}" par ${course.teacher_first_name} ${course.teacher_last_name}`
        );
      });

      return;
    }

    const course = courses[0];
    console.log(`✅ Cours trouvé:`);
    console.log(`   - ID: ${course.id}`);
    console.log(`   - Titre: "${course.title}"`);
    console.log(
      `   - Enseignant: ${course.teacher_first_name} ${course.teacher_last_name} (ID: ${course.teacherId})`
    );
    console.log(
      `   - Description: ${course.description || "Aucune description"}`
    );

    // Vérifier les inscriptions
    const [enrollments] = await pool.query(
      `SELECT 
        ce.student_id,
        u.first_name,
        u.last_name,
        u.email,
        ce.status,
        ce.enrolled_at
       FROM course_enrollments ce
       JOIN users u ON ce.student_id = u.id
       WHERE ce.course_id = 34
       ORDER BY ce.enrolled_at DESC`
    );

    console.log(`\n👥 Inscriptions (${enrollments.length}):`);
    if (enrollments.length === 0) {
      console.log("   ❌ Aucun étudiant inscrit");
    } else {
      enrollments.forEach((enrollment, index) => {
        console.log(
          `   ${index + 1}. ${enrollment.first_name} ${enrollment.last_name} (${
            enrollment.email
          })`
        );
        console.log(`      Statut: ${enrollment.status}`);
        console.log(
          `      Inscrit le: ${new Date(
            enrollment.enrolled_at
          ).toLocaleDateString()}`
        );
        console.log("");
      });
    }

    // Vérifier les inscriptions actives seulement
    const [activeEnrollments] = await pool.query(
      `SELECT COUNT(*) as count
       FROM course_enrollments
       WHERE course_id = 34 AND status = 'active'`
    );

    console.log(`📊 Inscriptions actives: ${activeEnrollments[0].count}`);
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    process.exit(0);
  }
}

checkCourse34();
