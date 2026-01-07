const { pool } = require("./src/config/db");

async function checkContentType() {
  try {
    const [contents] = await pool.query("SELECT * FROM course_contents");

    console.log("Tous les contenus :");
    for (const content of contents) {
      console.log({
        id: content.id,
        type: `"${content.content_type}"`,
        length: content.content_type ? content.content_type.length : 0,
        file: content.file_name,
        mime: content.mime_type,
      });
    }

    // Forcer la mise à jour
    console.log("\n🔧 Mise à jour forcée...");
    await pool.query(
      "UPDATE course_contents SET content_type = 'file' WHERE id = 1"
    );

    const [updated] = await pool.query(
      "SELECT * FROM course_contents WHERE id = 1"
    );
    console.log("\nAprès mise à jour :");
    console.log(updated[0]);
  } catch (error) {
    console.error("Erreur:", error);
  } finally {
    process.exit();
  }
}

checkContentType();
