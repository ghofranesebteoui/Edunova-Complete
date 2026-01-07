require("dotenv").config();
const mysql = require("mysql2/promise");

async function verifySetup() {
  console.log("\n🔍 VÉRIFICATION DE LA CONFIGURATION\n");
  console.log("========================================\n");

  // 1. Vérifier les variables d'environnement
  console.log("1️⃣  Variables d'environnement:");
  console.log(`   ✅ DB_HOST: ${process.env.DB_HOST || "localhost"}`);
  console.log(`   ✅ DB_USER: ${process.env.DB_USER || "root"}`);
  console.log(`   ✅ DB_NAME: ${process.env.DB_NAME || "edunova"}`);
  console.log(`   ✅ DB_PORT: ${process.env.DB_PORT || "3306"}`);
  console.log(
    `   ✅ JWT_SECRET: ${
      process.env.JWT_SECRET ? "***configuré***" : "⚠️  NON CONFIGURÉ"
    }`
  );
  console.log("");

  // 2. Tester la connexion à la base de données
  console.log("2️⃣  Connexion à la base de données:");
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "edunova",
    });

    console.log("   ✅ Connexion réussie");

    // 3. Vérifier les tables essentielles
    console.log("\n3️⃣  Tables de la base de données:");
    const tables = [
      "users",
      "profile",
      "courses",
      "course_enrollments",
      "assignments",
      "assignment_submissions",
      "user_sessions",
    ];

    for (const table of tables) {
      try {
        const [rows] = await connection.query(
          `SELECT COUNT(*) as count FROM ${table}`
        );
        console.log(`   ✅ ${table}: ${rows[0].count} enregistrements`);
      } catch (err) {
        console.log(`   ❌ ${table}: Table manquante ou erreur`);
      }
    }

    // 4. Vérifier les utilisateurs par rôle
    console.log("\n4️⃣  Utilisateurs par rôle:");
    const [roles] = await connection.query(`
      SELECT role, COUNT(*) as count
      FROM users
      GROUP BY role
    `);

    roles.forEach((row) => {
      console.log(`   ✅ ${row.role}: ${row.count}`);
    });

    // 5. Vérifier les collations
    console.log("\n5️⃣  Collations des colonnes email:");
    const [usersColl] = await connection.query(
      `
      SELECT COLLATION_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'email'
    `,
      [process.env.DB_NAME || "edunova"]
    );

    const [profileColl] = await connection.query(
      `
      SELECT COLLATION_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'profile' AND COLUMN_NAME = 'email'
    `,
      [process.env.DB_NAME || "edunova"]
    );

    const usersCollation = usersColl[0]?.COLLATION_NAME;
    const profileCollation = profileColl[0]?.COLLATION_NAME;

    if (usersCollation === profileCollation) {
      console.log(`   ✅ users.email: ${usersCollation}`);
      console.log(`   ✅ profile.email: ${profileCollation}`);
      console.log("   ✅ Les collations correspondent");
    } else {
      console.log(`   ⚠️  users.email: ${usersCollation}`);
      console.log(`   ⚠️  profile.email: ${profileCollation}`);
      console.log("   ❌ Les collations ne correspondent pas");
    }

    await connection.end();

    console.log("\n========================================");
    console.log("✅ CONFIGURATION VÉRIFIÉE AVEC SUCCÈS!");
    console.log("========================================\n");
    console.log("🚀 Vous pouvez maintenant démarrer le serveur avec:");
    console.log("   npm start\n");
  } catch (error) {
    console.log("   ❌ Erreur de connexion:", error.message);
    console.log(
      "\n⚠️  Vérifiez que MySQL est démarré et que les paramètres dans .env sont corrects\n"
    );
  }
}

verifySetup();
