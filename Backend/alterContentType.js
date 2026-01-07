const { pool } = require("./src/config/db");

async function alterContentType() {
  try {
    console.log("🔧 Modification de la colonne content_type...\n");

    // Modifier l'ENUM pour ajouter 'file' et 'image'
    await pool.query(`
      ALTER TABLE course_contents 
      MODIFY COLUMN content_type ENUM('pdf', 'video', 'link', 'document', 'file', 'image') NOT NULL DEFAULT 'file'
    `);

    console.log("✅ Colonne modifiée avec succès\n");

    // Mettre à jour les contenus vides
    await pool.query(`
      UPDATE course_contents 
      SET content_type = 'file' 
      WHERE content_type = '' OR content_type IS NULL
    `);

    console.log("✅ Contenus mis à jour\n");

    // Vérifier
    const [contents] = await pool.query(
      "SELECT id, content_type, file_name FROM course_contents"
    );
    console.log("📚 Contenus après modification :");
    console.table(contents);
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  } finally {
    process.exit();
  }
}

alterContentType();
