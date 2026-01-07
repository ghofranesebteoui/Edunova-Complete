const { pool } = require("./src/config/db");

function getContentType(mimetype, filename) {
  if (!mimetype && !filename) return "file";

  const mime = mimetype || "";
  const name = filename || "";

  if (mime.startsWith("video/") || name.includes("video")) return "video";
  if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (mime.startsWith("image/") || /\.(jpg|jpeg|png|gif|webp)$/i.test(name))
    return "image";
  if (mime.includes("presentation") || /\.(ppt|pptx)$/i.test(name))
    return "file";
  if (mime.includes("document") || /\.(doc|docx)$/i.test(name)) return "file";

  return "file";
}

async function fixContentTypes() {
  try {
    console.log("🔧 Correction des types de contenu...\n");

    // Récupérer tous les contenus
    const [contents] = await pool.query(
      "SELECT id, content_type, mime_type, file_name, url FROM course_contents"
    );

    console.log(`📚 ${contents.length} contenus trouvés\n`);

    let fixed = 0;

    for (const content of contents) {
      let newType = content.content_type;

      // Si le type est vide ou invalide
      if (!newType || newType === "") {
        if (content.url) {
          // C'est un lien ou une vidéo
          if (
            content.url.includes("youtube.com") ||
            content.url.includes("youtu.be") ||
            content.url.includes("vimeo.com")
          ) {
            newType = "video";
          } else {
            newType = "link";
          }
        } else {
          // C'est un fichier uploadé
          newType = getContentType(content.mime_type, content.file_name);
        }

        // Mettre à jour
        await pool.query(
          "UPDATE course_contents SET content_type = ? WHERE id = ?",
          [newType, content.id]
        );

        console.log(
          `✅ ID ${content.id}: "${
            content.file_name || content.url
          }" → ${newType}`
        );
        fixed++;
      }
    }

    console.log(`\n✅ ${fixed} contenus corrigés !`);

    // Afficher un résumé
    const [summary] = await pool.query(`
      SELECT content_type, COUNT(*) as count 
      FROM course_contents 
      GROUP BY content_type
    `);

    console.log("\n📊 Résumé des types de contenu :");
    console.table(summary);
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    process.exit();
  }
}

fixContentTypes();
