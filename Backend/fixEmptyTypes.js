const { pool } = require("./src/config/db");

async function fixEmptyTypes() {
  try {
    const [contents] = await pool.query(
      'SELECT * FROM course_contents WHERE content_type = "" OR content_type IS NULL'
    );

    console.log("Contenus avec type vide :");
    console.table(contents);

    if (contents.length > 0) {
      await pool.query(
        'UPDATE course_contents SET content_type = "file" WHERE content_type = "" OR content_type IS NULL'
      );
      console.log("✅ Tous les types vides ont été corrigés");
    }

    const [summary] = await pool.query(
      "SELECT content_type, COUNT(*) as count FROM course_contents GROUP BY content_type"
    );
    console.log("\nRésumé final :");
    console.table(summary);
  } catch (error) {
    console.error("Erreur:", error);
  } finally {
    process.exit();
  }
}

fixEmptyTypes();
