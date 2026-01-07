require("dotenv").config();
const mysql = require("mysql2/promise");

async function fixUserRoles() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "edunova",
  });

  try {
    console.log("\n🔧 Correction des rôles utilisateurs...\n");

    // Vérifier les utilisateurs sans rôle ou avec rôle vide
    const [usersWithoutRole] = await connection.query(`
      SELECT id, first_name, last_name, email, role
      FROM users
      WHERE role IS NULL OR role = ''
    `);

    console.log(`📋 Utilisateurs sans rôle: ${usersWithoutRole.length}`);

    if (usersWithoutRole.length > 0) {
      console.log("\nUtilisateurs à corriger:");
      usersWithoutRole.forEach((user) => {
        console.log(
          `   ${user.id}. ${user.first_name} ${user.last_name} (${user.email})`
        );
      });

      // Déterminer le rôle basé sur les inscriptions
      for (const user of usersWithoutRole) {
        // Vérifier si l'utilisateur a des cours en tant qu'enseignant
        const [teacherCourses] = await connection.query(
          "SELECT COUNT(*) as count FROM courses WHERE teacherId = ?",
          [user.id]
        );

        // Vérifier si l'utilisateur a des inscriptions en tant qu'étudiant
        const [studentEnrollments] = await connection.query(
          "SELECT COUNT(*) as count FROM course_enrollments WHERE student_id = ?",
          [user.id]
        );

        let newRole = "etudiant"; // Par défaut

        if (teacherCourses[0].count > 0) {
          newRole = "enseignant";
        } else if (studentEnrollments[0].count > 0) {
          newRole = "etudiant";
        }

        // Mettre à jour le rôle
        await connection.query("UPDATE users SET role = ? WHERE id = ?", [
          newRole,
          user.id,
        ]);

        console.log(`   ✅ ${user.first_name} ${user.last_name} -> ${newRole}`);
      }
    }

    // Afficher le résumé
    const [summary] = await connection.query(`
      SELECT 
        role,
        COUNT(*) as count
      FROM users
      GROUP BY role
    `);

    console.log("\n📊 Résumé des rôles:");
    summary.forEach((row) => {
      console.log(`   ${row.role || "VIDE"}: ${row.count}`);
    });

    console.log("\n✅ Correction terminée!\n");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

fixUserRoles();
