require("dotenv").config();
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function resetPassword() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "edunova",
  });

  try {
    console.log("\n🔐 RÉINITIALISATION DE MOT DE PASSE\n");
    console.log("========================================\n");

    // Afficher les utilisateurs
    const [users] = await connection.query(`
      SELECT id, first_name, last_name, email, role
      FROM users
      ORDER BY role, first_name
    `);

    console.log("📋 Utilisateurs disponibles:\n");
    users.forEach((user, index) => {
      console.log(
        `   ${index + 1}. ${user.first_name} ${user.last_name} (${
          user.email
        }) - ${user.role}`
      );
    });

    console.log("\n========================================\n");

    // Demander l'email
    const email = await question("Entrez l'email de l'utilisateur: ");

    // Vérifier si l'utilisateur existe
    const [targetUsers] = await connection.query(
      "SELECT id, first_name, last_name, email, role FROM users WHERE email = ?",
      [email.trim()]
    );

    if (targetUsers.length === 0) {
      console.log("\n❌ Utilisateur non trouvé\n");
      rl.close();
      await connection.end();
      return;
    }

    const user = targetUsers[0];
    console.log(
      `\n✅ Utilisateur trouvé: ${user.first_name} ${user.last_name} (${user.role})\n`
    );

    // Demander le nouveau mot de passe
    const newPassword = await question(
      "Entrez le nouveau mot de passe (min 8 caractères): "
    );

    if (newPassword.length < 8) {
      console.log("\n❌ Le mot de passe doit contenir au moins 8 caractères\n");
      rl.close();
      await connection.end();
      return;
    }

    // Confirmer
    const confirm = await question(
      `\n⚠️  Confirmer la réinitialisation pour ${user.email}? (oui/non): `
    );

    if (confirm.toLowerCase() !== "oui") {
      console.log("\n❌ Opération annulée\n");
      rl.close();
      await connection.end();
      return;
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Mettre à jour dans la base de données
    await connection.query("UPDATE users SET password_hash = ? WHERE id = ?", [
      hashedPassword,
      user.id,
    ]);

    console.log("\n========================================");
    console.log("✅ MOT DE PASSE RÉINITIALISÉ AVEC SUCCÈS!");
    console.log("========================================\n");

    console.log("📋 Informations de connexion:");
    console.log(`   Email: ${user.email}`);
    console.log(`   Nouveau mot de passe: ${newPassword}`);
    console.log(`   Rôle: ${user.role}\n`);

    rl.close();
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error);
    rl.close();
  } finally {
    await connection.end();
  }
}

resetPassword();
