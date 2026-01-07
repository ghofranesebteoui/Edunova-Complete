require("dotenv").config();
const mysql = require("mysql2/promise");

async function fixProfiles() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "edunova",
  });

  try {
    console.log("\n🔧 Vérification et création des profils manquants...\n");

    // Récupérer tous les utilisateurs
    const [users] = await connection.query(
      "SELECT id, email, first_name, last_name, role FROM users"
    );

    console.log(`📋 Total utilisateurs: ${users.length}`);

    let created = 0;
    let existing = 0;

    for (const user of users) {
      // Vérifier si le profil existe
      const [profiles] = await connection.query(
        "SELECT id FROM profile WHERE email = ?",
        [user.email]
      );

      if (profiles.length === 0) {
        // Créer le profil
        await connection.query(
          `INSERT INTO profile (email, phone, address, age, profile_image, level, enrollment_year, specialty, years_experience)
           VALUES (?, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL)`,
          [user.email]
        );
        console.log(
          `   ✅ Profil créé pour: ${user.first_name} ${user.last_name} (${user.email})`
        );
        created++;
      } else {
        existing++;
      }
    }

    console.log(`\n📊 Résumé:`);
    console.log(`   Profils existants: ${existing}`);
    console.log(`   Profils créés: ${created}`);
    console.log(`\n✅ Vérification terminée!\n`);
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

fixProfiles();
