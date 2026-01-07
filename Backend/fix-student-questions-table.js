const { pool } = require("./src/config/db");

async function fixStudentQuestionsTable() {
  try {
    console.log("🔍 Vérification de la table student_questions...\n");

    // Vérifier si la table existe
    const [tables] = await pool.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'student_questions'
    `);

    if (tables.length === 0) {
      console.log("❌ La table student_questions n'existe pas.");
      console.log("📝 Création de la table...\n");

      await pool.query(`
        CREATE TABLE student_questions (
          id INT AUTO_INCREMENT PRIMARY KEY,
          student_id INT NOT NULL,
          teacher_id INT NOT NULL,
          course_id INT NOT NULL,
          question_text TEXT NOT NULL,
          answer TEXT NULL,
          status ENUM('pending', 'answered') DEFAULT 'pending',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          answered_at TIMESTAMP NULL,
          FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
          INDEX idx_teacher_course (teacher_id, course_id),
          INDEX idx_student_course (student_id, course_id),
          INDEX idx_status (status)
        )
      `);

      console.log("✅ Table student_questions créée avec succès!\n");
    } else {
      console.log("✅ La table student_questions existe.\n");

      // Vérifier les colonnes
      const [columns] = await pool.query(`
        SELECT COLUMN_NAME
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'student_questions'
      `);

      const columnNames = columns.map((c) => c.COLUMN_NAME);
      console.log("📋 Colonnes actuelles:", columnNames.join(", "));

      // Vérifier si 'question' existe mais pas 'question_text'
      if (
        columnNames.includes("question") &&
        !columnNames.includes("question_text")
      ) {
        console.log(
          "\n⚠️  Colonne 'question' trouvée, renommage en 'question_text'..."
        );
        await pool.query(
          `ALTER TABLE student_questions CHANGE COLUMN question question_text TEXT NOT NULL`
        );
        console.log("✅ Colonne renommée avec succès!");
      } else if (
        !columnNames.includes("question_text") &&
        !columnNames.includes("question")
      ) {
        console.log(
          "\n⚠️  Aucune colonne question trouvée, ajout de 'question_text'..."
        );
        await pool.query(
          `ALTER TABLE student_questions ADD COLUMN question_text TEXT NOT NULL AFTER course_id`
        );
        console.log("✅ Colonne ajoutée avec succès!");
      } else if (columnNames.includes("question_text")) {
        console.log("\n✅ La colonne 'question_text' existe déjà.");
      }
    }

    // Afficher la structure finale
    const [finalColumns] = await pool.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'student_questions'
      ORDER BY ORDINAL_POSITION
    `);

    console.log("\n📋 Structure finale de la table student_questions:");
    finalColumns.forEach((col) => {
      console.log(
        `  - ${col.COLUMN_NAME}: ${col.DATA_TYPE} ${
          col.IS_NULLABLE === "NO" ? "NOT NULL" : "NULL"
        }`
      );
    });

    console.log("\n✅ Vérification terminée!");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  } finally {
    process.exit(0);
  }
}

fixStudentQuestionsTable();
