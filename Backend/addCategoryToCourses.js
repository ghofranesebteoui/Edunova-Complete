require('dotenv').config();
const mysql = require('mysql2/promise');

async function addCategoryToCourses() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'edunova'
  });

  try {
    console.log('Ajout de la colonne category à la table courses...');

    // Vérifier si la colonne existe déjà
    const [columns] = await connection.query(`
      SHOW COLUMNS FROM courses LIKE 'category'
    `);

    if (columns.length === 0) {
      // Ajouter la colonne category
      await connection.query(`
        ALTER TABLE courses 
        ADD COLUMN category VARCHAR(100) DEFAULT 'Général'
      `);
      console.log('✅ Colonne category ajoutée');

      // Mettre à jour quelques cours avec des catégories
      await connection.query(`
        UPDATE courses 
        SET category = CASE 
          WHEN title LIKE '%Math%' OR title LIKE '%Calcul%' THEN 'Mathématiques'
          WHEN title LIKE '%Info%' OR title LIKE '%Program%' OR title LIKE '%Code%' THEN 'Informatique'
          WHEN title LIKE '%Langue%' OR title LIKE '%Français%' OR title LIKE '%Anglais%' THEN 'Langues'
          WHEN title LIKE '%Science%' OR title LIKE '%Physique%' OR title LIKE '%Chimie%' THEN 'Sciences'
          WHEN title LIKE '%Art%' OR title LIKE '%Design%' THEN 'Arts'
          ELSE 'Général'
        END
      `);
      console.log('✅ Catégories mises à jour');
    } else {
      console.log('ℹ️  La colonne category existe déjà');
    }

    // Ajouter la colonne status si elle n'existe pas
    const [statusColumns] = await connection.query(`
      SHOW COLUMNS FROM courses LIKE 'status'
    `);

    if (statusColumns.length === 0) {
      await connection.query(`
        ALTER TABLE courses 
        ADD COLUMN status VARCHAR(20) DEFAULT 'active'
      `);
      console.log('✅ Colonne status ajoutée');
    }

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await connection.end();
  }
}

addCategoryToCourses();
