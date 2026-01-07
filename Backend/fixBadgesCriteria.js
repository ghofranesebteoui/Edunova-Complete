const { pool } = require("./src/config/db");

async function fixBadgesCriteria() {
  try {
    console.log("🔧 Correction des critères de badges...\n");

    // Mettre à jour les types de critères pour correspondre au code
    await pool.query(`
      UPDATE badges 
      SET criteria_type = 'quiz_completion' 
      WHERE criteria_type = 'quiz_count'
    `);

    await pool.query(`
      UPDATE badges 
      SET criteria_type = 'quiz_score' 
      WHERE criteria_type = 'perfect_score' OR criteria_type = 'score_average'
    `);

    console.log("✅ Critères mis à jour\n");

    // Afficher les badges corrigés
    const [badges] = await pool.query("SELECT * FROM badges");
    console.log("📛 Badges après correction :");
    console.table(badges);

    console.log("\n📋 Explication des critères :");
    console.log("- quiz_completion : Badge obtenu après avoir complété X quiz");
    console.log("- quiz_score : Badge obtenu en atteignant un score de X%");
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    process.exit();
  }
}

fixBadgesCriteria();
