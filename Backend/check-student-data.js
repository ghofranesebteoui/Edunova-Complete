require("dotenv").config();
const mysql = require("mysql2/promise");

async function checkStudentData() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "edunova",
  });

  try {
    console.log("\n========================================");
    console.log("   🔍 VÉRIFICATION DES DONNÉES ÉTUDIANTS");
    console.log("========================================\n");

    // Vérifier les utilisateurs
    const [users] = await connection.query(`
      SELECT id, first_name, last_name, email, role, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 10
    `);

    console.log("👥 UTILISATEURS (10 derniers):");
    users.forEach((user) => {
      console.log(
        `   ${user.id}. ${user.first_name} ${user.last_name} (${user.email}) - ${user.role}`
      );
    });
    console.log("");

    // Vérifier la table profile
    const [profiles] = await connection.query(`
      SELECT * FROM profile LIMIT 5
    `);

    console.log("📋 PROFILS (5 premiers):");
    if (profiles.length === 0) {
      console.log("   ⚠️  Aucun profil trouvé");
    } else {
      profiles.forEach((profile) => {
        console.log(
          `   Email: ${profile.email}, Phone: ${
            profile.phone || "N/A"
          }, Image: ${profile.profile_image ? "Oui" : "Non"}`
        );
      });
    }
    console.log("");

    // Vérifier les inscriptions
    const [enrollments] = await connection.query(`
      SELECT ce.*, u.first_name, u.last_name, c.title
      FROM course_enrollments ce
      JOIN users u ON ce.student_id = u.id
      JOIN courses c ON ce.course_id = c.id
      LIMIT 5
    `);

    console.log("📚 INSCRIPTIONS (5 premières):");
    if (enrollments.length === 0) {
      console.log("   ⚠️  Aucune inscription trouvée");
    } else {
      enrollments.forEach((e) => {
        console.log(
          `   ${e.first_name} ${e.last_name} -> ${e.title} (${e.status})`
        );
      });
    }
    console.log("");

    // Vérifier les cours
    const [courses] = await connection.query(`
      SELECT id, title, teacherId, createdAt
      FROM courses
      LIMIT 5
    `);

    console.log("📖 COURS (5 premiers):");
    courses.forEach((course) => {
      console.log(
        `   ${course.id}. ${course.title} (Prof ID: ${course.teacherId})`
      );
    });
    console.log("");

    console.log("========================================\n");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

checkStudentData();
