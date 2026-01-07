require("dotenv").config();
const mysql = require("mysql2/promise");

async function fixCollation() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "edunova",
  });

  try {
    console.log("\n🔧 Correction des collations...\n");

    // Vérifier les collations actuelles
    const [usersColl] = await connection.query(
      `
      SELECT COLUMN_NAME, COLLATION_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'email'
    `,
      [process.env.DB_NAME || "edunova"]
    );

    const [profileColl] = await connection.query(
      `
      SELECT COLUMN_NAME, COLLATION_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'profile' AND COLUMN_NAME = 'email'
    `,
      [process.env.DB_NAME || "edunova"]
    );

    console.log("📋 Collations actuelles:");
    console.log(`   users.email: ${usersColl[0]?.COLLATION_NAME || "N/A"}`);
    console.log(`   profile.email: ${profileColl[0]?.COLLATION_NAME || "N/A"}`);

    // Mettre à jour la collation de la table profile pour correspondre à users
    console.log("\n🔄 Mise à jour de la collation de profile.email...");

    await connection.query(`
      ALTER TABLE profile 
      MODIFY COLUMN email VARCHAR(255) 
      CHARACTER SET utf8mb4 
      COLLATE utf8mb4_general_ci
    `);

    console.log("   ✅ Collation mise à jour");

    // Vérifier à nouveau
    const [newProfileColl] = await connection.query(
      `
      SELECT COLUMN_NAME, COLLATION_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'profile' AND COLUMN_NAME = 'email'
    `,
      [process.env.DB_NAME || "edunova"]
    );

    console.log("\n📋 Nouvelles collations:");
    console.log(`   users.email: ${usersColl[0]?.COLLATION_NAME || "N/A"}`);
    console.log(
      `   profile.email: ${newProfileColl[0]?.COLLATION_NAME || "N/A"}`
    );

    console.log("\n✅ Correction terminée!\n");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

fixCollation();
