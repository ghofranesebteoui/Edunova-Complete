const { pool } = require("./src/config/db");

async function checkEnrollments() {
  try {
    console.log("📊 Statistiques des inscriptions\n");

    // Compter les inscriptions par étudiant
    const [stats] = await pool.query(`
      SELECT 
        u.email, 
        u.first_name, 
        u.last_name, 
        COUNT(ce.id) as total_courses 
      FROM users u 
      LEFT JOIN course_enrollments ce ON u.id = ce.student_id 
      WHERE u.role = 'etudiant' 
      GROUP BY u.id 
      ORDER BY u.email
    `);

    console.log("Inscriptions par étudiant :");
    console.table(stats);

    // Compter le total
    const [total] = await pool.query(`
      SELECT COUNT(*) as total FROM course_enrollments
    `);

    console.log(`\n✅ Total des inscriptions : ${total[0].total}`);

    // Afficher quelques exemples d'inscriptions
    const [examples] = await pool.query(`
      SELECT 
        u.email as etudiant,
        c.title as cours,
        ce.enrolled_at
      FROM course_enrollments ce
      JOIN users u ON ce.student_id = u.id
      JOIN courses c ON ce.course_id = c.id
      ORDER BY ce.enrolled_at DESC
      LIMIT 10
    `);

    console.log("\n📚 Dernières inscriptions :");
    console.table(examples);
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    process.exit();
  }
}

checkEnrollments();
