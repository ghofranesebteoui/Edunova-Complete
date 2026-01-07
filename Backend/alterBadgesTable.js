const { pool } = require("./src/config/db");

async function alterBadgesTable() {
  try {
    console.log("🔧 Modification de la table badges...\n");

    // Modifier l'ENUM pour inclure les bons types
    await pool.query(`
      ALTER TABLE badges 
      MODIFY COLUMN criteria_type ENUM(
        'quiz_count', 
        'quiz_completion', 
        'score_average', 
        'quiz_score', 
        'streak', 
        'perfect_score'
      ) DEFAULT 'quiz_completion'
    `);

    console.log("✅ Table modifiée avec succès\n");

    // Mettre à jour les badges existants
    await pool.query(`
      UPDATE badges 
      SET criteria_type = 'quiz_completion' 
      WHERE name IN ('First Steps', 'Quiz Master', 'Quiz Legend')
    `);

    await pool.query(`
      UPDATE badges 
      SET criteria_type = 'quiz_score' 
      WHERE name IN ('Perfect Score', 'High Achiever')
    `);

    console.log("✅ Badges mis à jour\n");

    // Afficher les badges
    const [badges] = await pool.query("SELECT * FROM badges ORDER BY id");
    console.log("📛 Badges configurés :");
    console.table(badges);

    console.log("\n📋 Comment obtenir chaque badge :");
    badges.forEach((badge) => {
      if (badge.criteria_type === "quiz_completion") {
        console.log(`🏆 ${badge.name}: Complétez ${badge.criteria_value} quiz`);
      } else if (badge.criteria_type === "quiz_score") {
        console.log(
          `🏆 ${badge.name}: Obtenez un score de ${badge.criteria_value}% ou plus`
        );
      }
    });
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  } finally {
    process.exit();
  }
}

alterBadgesTable();
